import json
import os
import warnings
import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import HistGradientBoostingClassifier, RandomForestClassifier
from sklearn.inspection import permutation_importance
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, f1_score, precision_recall_curve, precision_score, recall_score, roc_auc_score
from sklearn.model_selection import train_test_split
from sklearn.neighbors import NearestNeighbors
from sklearn.tree import DecisionTreeClassifier

from src.preprocessing import FEATURE_SET_NO_INT, MED_KEYS, map_diag_level1, map_medical_specialty

warnings.filterwarnings("ignore")

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CSV_PATH = os.path.join(ROOT_DIR, "data", "diabetic_data.csv")
MODELS_DIR = os.path.join(ROOT_DIR, "models")
REPORTS_DIR = os.path.join(ROOT_DIR, "reports")


def simple_smote(X: pd.DataFrame, y: pd.Series, random_state: int = 20):
    """Synthesize minority-class samples using 5-nearest-neighbor interpolation."""
    rng = np.random.default_rng(random_state)
    X_arr = X.to_numpy(dtype=np.float64)
    y_arr = y.to_numpy(dtype=np.int64)
    minority_idx = np.where(y_arr == 1)[0]
    majority_count = int(np.sum(y_arr == 0))
    n_synthetic = majority_count - len(minority_idx)
    if n_synthetic <= 0:
        return X, y

    X_min = X_arr[minority_idx]
    nn = NearestNeighbors(n_neighbors=6).fit(X_min)
    _, indices = nn.kneighbors(X_min)

    synth = np.zeros((n_synthetic, X_arr.shape[1]), dtype=np.float64)
    for i in range(n_synthetic):
        idx = rng.integers(0, len(X_min))
        neighbor_idx = indices[idx, rng.integers(1, 6)]
        alpha = rng.random()
        synth[i] = X_min[idx] + alpha * (X_min[neighbor_idx] - X_min[idx])

    X_res = np.vstack([X_arr, synth])
    y_res = np.concatenate([y_arr, np.ones(n_synthetic, dtype=np.int64)])
    return pd.DataFrame(X_res, columns=X.columns), pd.Series(y_res)


def train():
    os.makedirs(MODELS_DIR, exist_ok=True)
    os.makedirs(REPORTS_DIR, exist_ok=True)

    print(f"Loading dataset from {CSV_PATH}...")
    df = pd.read_csv(CSV_PATH)
    raw_rows = len(df)

    df = df.drop(["weight", "payer_code", "citoglipton", "examide"], axis=1)
    mask_drop = (
        (df["diag_1"] == "?")
        | (df["diag_2"] == "?")
        | (df["diag_3"] == "?")
        | (df["race"] == "?")
        | (df["discharge_disposition_id"] == 11)
        | (df["gender"] == "Unknown/Invalid")
    )
    df = df.loc[~mask_drop].copy()

    df["service_utilization"] = df["number_outpatient"] + df["number_emergency"] + df["number_inpatient"]
    df["numchange"] = sum(df[col].isin(["Up", "Down"]).astype(int) for col in MED_KEYS)

    df["admission_type_id"] = df["admission_type_id"].replace({2: 1, 7: 1, 6: 5, 8: 5})
    df["discharge_disposition_id"] = df["discharge_disposition_id"].replace(
        {6: 1, 8: 1, 9: 1, 13: 1, 3: 2, 4: 2, 5: 2, 14: 2, 22: 2, 23: 2, 24: 2,
         12: 10, 15: 10, 16: 10, 17: 10, 25: 18, 26: 18}
    )
    df["admission_source_id"] = df["admission_source_id"].replace(
        {2: 1, 3: 1, 5: 4, 6: 4, 10: 4, 22: 4, 25: 4,
         15: 9, 17: 9, 20: 9, 21: 9, 13: 11, 14: 11}
    )

    df["change"] = df["change"].replace({"Ch": 1, "No": 0}).astype(int)
    df["gender"] = df["gender"].replace({"Male": 1, "Female": 0}).astype(int)
    df["diabetesMed"] = df["diabetesMed"].replace({"Yes": 1, "No": 0}).astype(int)
    for col in MED_KEYS:
        df[col] = df[col].replace({"No": 0, "Steady": 1, "Up": 1, "Down": 1}).astype(int)

    df["A1Cresult"] = df["A1Cresult"].replace({">7": 1, ">8": 1, "Norm": 0, "None": -99}).fillna(-99).astype(int)
    df["max_glu_serum"] = df["max_glu_serum"].replace({">200": 1, ">300": 1, "Norm": 0, "None": -99}).fillna(-99).astype(float)

    age_map = {f"[{10*i}-{10*(i+1)})": i + 1 for i in range(10)}
    df["age"] = df["age"].replace(age_map).astype(int)
    df["readmitted"] = df["readmitted"].replace({">30": 0, "<30": 1, "NO": 0}).astype(int)
    df["level1_diag1"] = df["diag_1"].apply(map_diag_level1)
    df["level1_diag2"] = df["diag_2"].apply(map_diag_level1)
    df["level1_diag3"] = df["diag_3"].apply(map_diag_level1)
    df["spec"] = df["medical_specialty"].apply(map_medical_specialty)

    df["number_outpatient_log1p"] = np.log1p(df["number_outpatient"])
    df["number_emergency_log1p"] = np.log1p(df["number_emergency"])
    df["number_inpatient_log1p"] = np.log1p(df["number_inpatient"])
    df["service_utilization_log1p"] = np.log1p(df["service_utilization"])
    df["num_active_meds"] = df[MED_KEYS].sum(axis=1)
    df["meds_per_day"] = df["num_medications"] / df["time_in_hospital"].clip(lower=1)
    df["inpatient_ratio"] = df["number_inpatient"] / (df["service_utilization"] + 1.0)
    df["inpatient_x_diagnoses"] = np.log1p(df["number_inpatient"] * df["number_diagnoses"])
    df["stay_x_meds"] = np.log1p(df["time_in_hospital"] * df["num_medications"])
    df["has_prior_inpatient"] = (df["number_inpatient"] > 0).astype(int)
    df["has_prior_emergency"] = (df["number_emergency"] > 0).astype(int)
    df["diag_same_1_2"] = (df["level1_diag1"] == df["level1_diag2"]).astype(int)
    df["num_unique_diag_cats"] = [
        len({a, b, c}) for a, b, c in zip(df["level1_diag1"], df["level1_diag2"], df["level1_diag3"])
    ]

    df_unique = df.drop_duplicates(subset=["patient_nbr"], keep="first").copy()

    age_labels = {i + 1: f"{10*i}-{10*(i+1)}" for i in range(10)}
    age_stats = df_unique.groupby("age")["readmitted"].agg(["count", "mean"]).reset_index()
    diag_names = {
        1.0: "Circulatory", 2.0: "Respiratory", 3.0: "Digestive", 4.0: "Diabetes",
        5.0: "Injury", 6.0: "Musculoskeletal", 7.0: "Genitourinary", 8.0: "Neoplasms", 0.0: "Other",
    }
    diag_stats = df_unique.groupby("level1_diag1")["readmitted"].agg(["count", "mean"]).reset_index().sort_values("count", ascending=False)
    stay_stats = df_unique.groupby("time_in_hospital")["readmitted"].agg(["count", "mean"]).reset_index()

    cohort_summary = {
        "raw_encounters": int(raw_rows),
        "unique_patients": int(len(df_unique)),
        "readmitted_under_30": int(df_unique["readmitted"].sum()),
        "readmission_rate_pct": round(float(df_unique["readmitted"].mean()) * 100, 2),
        "avg_time_in_hospital": round(float(df_unique["time_in_hospital"].mean()), 2),
        "avg_num_medications": round(float(df_unique["num_medications"].mean()), 2),
        "age_breakdown": [
            {"age_group": age_labels[int(r["age"])], "patients": int(r["count"]), "readmit_rate": round(float(r["mean"]) * 100, 2)}
            for _, r in age_stats.iterrows()
        ],
        "diag_breakdown": [
            {"category": diag_names.get(float(r["level1_diag1"]), "Other"), "patients": int(r["count"]), "readmit_rate": round(float(r["mean"]) * 100, 2)}
            for _, r in diag_stats.iterrows()
        ],
        "stay_breakdown": [
            {"days": int(r["time_in_hospital"]), "patients": int(r["count"]), "readmit_rate": round(float(r["mean"]) * 100, 2)}
            for _, r in stay_stats.iterrows()
        ],
    }

    numerics = [
        "age", "time_in_hospital", "num_lab_procedures", "num_procedures",
        "num_medications", "number_diagnoses", "numchange",
        "number_outpatient_log1p", "number_emergency_log1p", "number_inpatient_log1p",
        "service_utilization_log1p", "num_active_meds", "meds_per_day", "inpatient_ratio",
        "inpatient_x_diagnoses", "stay_x_meds", "num_unique_diag_cats",
    ]
    df_unique["level1_diag1"] = df_unique["level1_diag1"].astype("object")
    df_unique["level1_diag2"] = df_unique["level1_diag2"].astype("object")
    df_unique["level1_diag3"] = df_unique["level1_diag3"].astype("object")

    # Split BEFORE scaling, outlier filtering, or SMOTE to prevent any data leakage
    train_df, test_df = train_test_split(
        df_unique, test_size=0.20, random_state=0, stratify=df_unique["readmitted"]
    )
    train_df = train_df.copy()
    test_df = test_df.copy()

    scaler_stats = {}
    for col in numerics:
        mean_val = float(train_df[col].mean())
        std_val = float(train_df[col].std(ddof=0))
        std_val = std_val if std_val > 0 else 1.0
        scaler_stats[col] = {"mean": mean_val, "std": std_val}
        train_df[col] = (train_df[col] - mean_val) / std_val
        test_df[col] = (test_df[col] - mean_val) / std_val

    # Filter extreme z-score outliers only from training data; keep test set untouched
    z_mask = (np.abs(train_df[numerics]) < 3).all(axis=1)
    train_df = train_df.loc[z_mask].copy()

    dummy_cols = [
        "gender", "admission_type_id", "discharge_disposition_id",
        "admission_source_id", "max_glu_serum", "A1Cresult",
        "level1_diag1", "level1_diag2", "level1_diag3", "spec",
    ]
    train_pd = pd.get_dummies(train_df, columns=dummy_cols, drop_first=True)
    train_pd = pd.concat([train_pd, pd.get_dummies(train_pd["race"])], axis=1)
    train_pd.drop(["race"], inplace=True, axis=1)

    test_pd = pd.get_dummies(test_df, columns=dummy_cols, drop_first=True)
    test_pd = pd.concat([test_pd, pd.get_dummies(test_pd["race"])], axis=1)
    test_pd.drop(["race"], inplace=True, axis=1)

    feature_cols = [c for c in FEATURE_SET_NO_INT if c in train_pd.columns]
    X_train = train_pd[feature_cols].astype(float)
    y_train = train_pd["readmitted"].astype(int)
    X_test = test_pd.reindex(columns=feature_cols, fill_value=0.0).astype(float)
    y_test = test_pd["readmitted"].astype(int)

    # Use class_weight="balanced" on real training data instead of SMOTE
    # (SMOTE interpolates binary one-hot features into fractional artifacts that cause trees to overfit)
    models_cfg = {
        "random_forest": (
            "Random Forest",
            RandomForestClassifier(
                n_estimators=300,
                max_depth=12,
                min_samples_leaf=25,
                max_features="sqrt",
                class_weight="balanced_subsample",
                random_state=42,
                n_jobs=-1,
            ),
        ),
        "decision_tree": (
            "Decision Tree",
            DecisionTreeClassifier(
                max_depth=6,
                min_samples_leaf=80,
                class_weight="balanced",
                criterion="gini",
                random_state=42,
            ),
        ),
        "logistic_regression": (
            "Logistic Regression",
            LogisticRegression(
                C=0.1,
                max_iter=1000,
                class_weight="balanced",
                random_state=42,
            ),
        ),
        "hist_gradient_boosting": (
            "Hist Gradient Boost",
            HistGradientBoostingClassifier(
                max_iter=200,
                max_depth=6,
                learning_rate=0.05,
                min_samples_leaf=50,
                l2_regularization=1.0,
                class_weight="balanced",
                random_state=42,
            ),
        ),
    }

    # Reserve a leak-free inner validation split from training data to tune each model's F1 threshold
    X_fit, X_val, y_fit, y_val = train_test_split(
        X_train, y_train, test_size=0.20, random_state=42, stratify=y_train
    )

    trained_models = {}
    model_metrics = []
    feature_importances = {}

    for key, (label, clf) in models_cfg.items():
        clf.fit(X_fit, y_fit)
        val_probs = clf.predict_proba(X_val)[:, 1]
        prec_curve, rec_curve, thresholds = precision_recall_curve(y_val, val_probs)
        f1_curve = (2 * prec_curve[:-1] * rec_curve[:-1]) / (prec_curve[:-1] + rec_curve[:-1] + 1e-12)
        best_threshold = float(thresholds[int(np.argmax(f1_curve))]) if len(thresholds) > 0 else 0.5

        clf.fit(X_train, y_train)
        probs = clf.predict_proba(X_test)[:, 1]
        preds = (probs >= best_threshold).astype(int)
        metrics = {
            "id": key,
            "name": label,
            "threshold": round(best_threshold, 4),
            "accuracy": round(float(accuracy_score(y_test, preds)), 4),
            "precision": round(float(precision_score(y_test, preds, zero_division=0)), 4),
            "recall": round(float(recall_score(y_test, preds, zero_division=0)), 4),
            "f1_score": round(float(f1_score(y_test, preds, zero_division=0)), 4),
            "roc_auc": round(float(roc_auc_score(y_test, probs)), 4),
        }
        model_metrics.append(metrics)
        trained_models[key] = clf

        if hasattr(clf, "feature_importances_"):
            imp = clf.feature_importances_
        elif hasattr(clf, "coef_"):
            imp = np.abs(clf.coef_[0]) / (np.abs(clf.coef_[0]).sum() + 1e-9)
        else:
            perm = permutation_importance(
                clf, X_test, y_test, n_repeats=3, random_state=42, scoring="roc_auc", n_jobs=-1
            )
            imp = np.clip(perm.importances_mean, 0.0, None)
            imp = imp / (imp.sum() + 1e-9)
        top_idx = np.argsort(imp)[::-1][:10]
        feature_importances[key] = [{"feature": feature_cols[i], "importance": round(float(imp[i]), 4)} for i in top_idx]

    header = f"| {'Model':<20} | {'Accuracy':>8} | {'Recall':>8} | {'F1-Score':>8} | {'ROC-AUC':>8} |"
    sep = f"|{'-' * 22}|{'-' * 10}|{'-' * 10}|{'-' * 10}|{'-' * 10}|"
    print("\n" + header)
    print(sep)
    for m in model_metrics:
        print(
            f"| {m['name']:<20} | {m['accuracy'] * 100:>7.2f}% | {m['recall'] * 100:>7.2f}% | "
            f"{m['f1_score'] * 100:>7.2f}% | {m['roc_auc'] * 100:>7.2f}% |"
        )
    print()

    joblib.dump({"models": trained_models, "feature_cols": feature_cols, "scaler_stats": scaler_stats}, os.path.join(MODELS_DIR, "models.joblib"))
    with open(os.path.join(REPORTS_DIR, "metadata.json"), "w", encoding="utf-8") as f:
        json.dump({"cohort_summary": cohort_summary, "model_metrics": model_metrics, "feature_importances": feature_importances, "feature_cols": feature_cols}, f, indent=2)
    print("Training complete. Saved models/models.joblib and reports/metadata.json.")


if __name__ == "__main__":
    train()
