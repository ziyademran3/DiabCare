from typing import Dict, List
import numpy as np
import pandas as pd

MED_KEYS = [
    "metformin", "repaglinide", "nateglinide", "chlorpropamide", "glimepiride",
    "glipizide", "glyburide", "pioglitazone", "rosiglitazone", "acarbose",
    "miglitol", "insulin", "glyburide-metformin", "tolazamide",
    "metformin-pioglitazone", "metformin-rosiglitazone",
    "glimepiride-pioglitazone", "glipizide-metformin", "troglitazone",
    "tolbutamide", "acetohexamide",
]

TOP_SPECIALTIES = [
    "InternalMedicine",
    "Emergency/Trauma",
    "Family/GeneralPractice",
    "Cardiology",
    "Surgery-General",
    "Nephrology",
    "Orthopedics",
    "Orthopedics-Reconstructive",
    "Radiologist",
    "Pulmonology",
    "Psychiatry",
]


def map_medical_specialty(val: str) -> str:
    """Group rare medical specialties into 'Other' and '?' into 'Missing'."""
    s = str(val).strip()
    if s in ("?", "", "nan", "None"):
        return "Missing"
    return s if s in TOP_SPECIALTIES else "Other"


FEATURE_SET_NO_INT = [
    "age", "time_in_hospital", "num_procedures", "num_medications",
    "number_outpatient_log1p", "number_emergency_log1p", "number_inpatient_log1p",
    "service_utilization_log1p", "num_active_meds", "meds_per_day", "inpatient_ratio",
    "number_diagnoses", "inpatient_x_diagnoses", "stay_x_meds",
    "has_prior_inpatient", "has_prior_emergency", "diag_same_1_2", "num_unique_diag_cats",
    "diabetesMed", "metformin", "repaglinide", "nateglinide",
    "chlorpropamide", "glimepiride", "glipizide", "glyburide", "pioglitazone",
    "rosiglitazone", "acarbose", "tolazamide", "insulin", "glyburide-metformin",
    "AfricanAmerican", "Asian", "Caucasian", "Hispanic", "Other", "gender_1",
    "admission_type_id_3", "admission_type_id_5",
    "discharge_disposition_id_2", "discharge_disposition_id_7",
    "discharge_disposition_id_10", "discharge_disposition_id_18",
    "admission_source_id_4", "admission_source_id_7", "admission_source_id_9",
    "max_glu_serum_0", "max_glu_serum_1.0", "A1Cresult_0", "A1Cresult_1",
    "level1_diag1_1.0", "level1_diag1_2.0", "level1_diag1_3.0",
    "level1_diag1_4.0", "level1_diag1_5.0", "level1_diag1_6.0",
    "level1_diag1_7.0", "level1_diag1_8.0",
    "level1_diag2_1.0", "level1_diag2_2.0", "level1_diag2_3.0",
    "level1_diag2_4.0", "level1_diag2_5.0", "level1_diag2_6.0",
    "level1_diag2_7.0", "level1_diag2_8.0",
    "level1_diag3_1.0", "level1_diag3_2.0", "level1_diag3_3.0",
    "level1_diag3_4.0", "level1_diag3_5.0", "level1_diag3_6.0",
    "level1_diag3_7.0", "level1_diag3_8.0",
    "spec_Emergency/Trauma", "spec_Family/GeneralPractice", "spec_InternalMedicine",
    "spec_Missing", "spec_Nephrology", "spec_Orthopedics",
    "spec_Orthopedics-Reconstructive", "spec_Other", "spec_Psychiatry",
    "spec_Pulmonology", "spec_Radiologist", "spec_Surgery-General",
]


def map_diag_level1(val: str) -> float:
    """Map ICD-9 diagnosis code to 9 clinical level-1 categories."""
    s = str(val)
    if "V" in s or "E" in s:
        return 0.0
    if s == "?":
        return -1.0
    v = float(s)
    if (390 <= v < 460) or (np.floor(v) == 785):
        return 1.0
    if (460 <= v < 520) or (np.floor(v) == 786):
        return 2.0
    if (520 <= v < 580) or (np.floor(v) == 787):
        return 3.0
    if np.floor(v) == 250:
        return 4.0
    if 800 <= v < 1000:
        return 5.0
    if 710 <= v < 740:
        return 6.0
    if (580 <= v < 630) or (np.floor(v) == 788):
        return 7.0
    if 140 <= v < 240:
        return 8.0
    return 0.0


def encode_single_patient(patient_dict: dict, feature_cols: List[str], scaler_stats: dict) -> pd.DataFrame:
    """Encode a single patient payload into the standardized model feature DataFrame."""
    row = {col: 0.0 for col in feature_cols}

    def std(name: str, raw_val: float) -> float:
        s = scaler_stats.get(name, {"mean": 0.0, "std": 1.0})
        return (raw_val - s["mean"]) / s["std"]

    outpatient = float(patient_dict["number_outpatient"])
    emergency = float(patient_dict["number_emergency"])
    inpatient = float(patient_dict["number_inpatient"])
    stay = float(patient_dict["time_in_hospital"])
    meds_count = float(patient_dict["num_medications"])
    service_util = outpatient + emergency + inpatient

    row["age"] = std("age", float(patient_dict["age_group"]))
    row["time_in_hospital"] = std("time_in_hospital", stay)
    row["num_procedures"] = std("num_procedures", float(patient_dict["num_procedures"]))
    row["num_medications"] = std("num_medications", meds_count)
    row["number_outpatient_log1p"] = std("number_outpatient_log1p", float(np.log1p(outpatient)))
    row["number_emergency_log1p"] = std("number_emergency_log1p", float(np.log1p(emergency)))
    row["number_inpatient_log1p"] = std("number_inpatient_log1p", float(np.log1p(inpatient)))
    row["service_utilization_log1p"] = std("service_utilization_log1p", float(np.log1p(service_util)))
    row["meds_per_day"] = std("meds_per_day", meds_count / max(stay, 1.0))
    row["inpatient_ratio"] = std("inpatient_ratio", inpatient / (service_util + 1.0))
    num_diags = float(patient_dict["number_diagnoses"])
    row["number_diagnoses"] = std("number_diagnoses", num_diags)
    if "inpatient_x_diagnoses" in row:
        row["inpatient_x_diagnoses"] = std("inpatient_x_diagnoses", float(np.log1p(inpatient * num_diags)))
    if "stay_x_meds" in row:
        row["stay_x_meds"] = std("stay_x_meds", float(np.log1p(stay * meds_count)))
    if "has_prior_inpatient" in row:
        row["has_prior_inpatient"] = 1.0 if inpatient > 0 else 0.0
    if "has_prior_emergency" in row:
        row["has_prior_emergency"] = 1.0 if emergency > 0 else 0.0

    d1 = float(patient_dict["primary_diag_category"])
    d2 = float(patient_dict.get("secondary_diag_category", d1))
    d3 = float(patient_dict.get("tertiary_diag_category", d1))
    if "diag_same_1_2" in row:
        row["diag_same_1_2"] = 1.0 if d1 == d2 else 0.0
    if "num_unique_diag_cats" in row:
        row["num_unique_diag_cats"] = std("num_unique_diag_cats", float(len({d1, d2, d3})))

    active_med_count = 0
    for med, active in patient_dict.get("medications", {}).items():
        if active:
            active_med_count += 1
        if med in row and active:
            row[med] = 1.0
    row["num_active_meds"] = std("num_active_meds", float(active_med_count))
    if "diabetesMed" in row:
        row["diabetesMed"] = 1.0 if active_med_count > 0 else 0.0

    race = patient_dict.get("race", "Caucasian")
    if race in row:
        row[race] = 1.0
    if patient_dict.get("gender") == "Male" and "gender_1" in row:
        row["gender_1"] = 1.0

    adm_col = f"admission_type_id_{patient_dict['admission_type_id']}"
    if adm_col in row:
        row[adm_col] = 1.0

    dis_col = f"discharge_disposition_id_{patient_dict['discharge_disposition_id']}"
    if dis_col in row:
        row[dis_col] = 1.0

    src_col = f"admission_source_id_{patient_dict['admission_source_id']}"
    if src_col in row:
        row[src_col] = 1.0

    max_glu = patient_dict.get("max_glu_serum", "None")
    if max_glu == "Norm" and "max_glu_serum_0" in row:
        row["max_glu_serum_0"] = 1.0
    elif max_glu in (">200", ">300") and "max_glu_serum_1.0" in row:
        row["max_glu_serum_1.0"] = 1.0

    a1c = patient_dict.get("A1Cresult", "None")
    if a1c == "Norm" and "A1Cresult_0" in row:
        row["A1Cresult_0"] = 1.0
    elif a1c in (">7", ">8") and "A1Cresult_1" in row:
        row["A1Cresult_1"] = 1.0

    diag_col = f"level1_diag1_{d1}"
    if diag_col in row:
        row[diag_col] = 1.0

    diag2_col = f"level1_diag2_{d2}"
    if diag2_col in row:
        row[diag2_col] = 1.0

    diag3_col = f"level1_diag3_{d3}"
    if diag3_col in row:
        row[diag3_col] = 1.0

    spec_col = f"spec_{map_medical_specialty(patient_dict.get('medical_specialty', '?'))}"
    if spec_col in row:
        row[spec_col] = 1.0

    return pd.DataFrame([[row[c] for c in feature_cols]], columns=feature_cols, dtype=np.float64)


def compute_clinical_drivers(patient_dict: dict) -> List[Dict[str, str]]:
    """Return human-readable clinical risk drivers for a patient record."""
    drivers: List[Dict[str, str]] = []
    inpatient = patient_dict["number_inpatient"]
    if inpatient >= 1:
        drivers.append({
            "factor": "Prior Inpatient Visits",
            "factor_ar": "زيارات تنويم سابقة",
            "impact": "high" if inpatient >= 2 else "moderate",
            "detail": f"{inpatient} prior inpatient admission(s) strongly elevates 30-day readmission risk.",
            "detail_ar": f"وجود {inpatient} زيارة تنويم سابقة يرفع احتمالية إعادة الدخول خلال 30 يوماً.",
        })
    if patient_dict["discharge_disposition_id"] in (2, 7, 10):
        drivers.append({
            "factor": "Discharge Disposition",
            "factor_ar": "حالة الخروج من المستشفى",
            "impact": "high",
            "detail": "Discharge to a care facility or against medical advice correlates with elevated readmission.",
            "detail_ar": "الخروج إلى مركز رعاية أو عكس النصيحة الطبية يرتبط بارتفاع خطر إعادة الدخول.",
        })
    stay = patient_dict["time_in_hospital"]
    if stay >= 6:
        drivers.append({
            "factor": "Extended Length of Stay",
            "factor_ar": "مدة الإقامة بالمستشفى",
            "impact": "moderate",
            "detail": f"{stay} days in hospital indicates higher acute complexity.",
            "detail_ar": f"الإقامة لمدة {stay} أيام تشير إلى تعقيد سريري أعلى.",
        })
    meds = patient_dict["num_medications"]
    if meds >= 18:
        drivers.append({
            "factor": "Polypharmacy Burden",
            "factor_ar": "تعدد الأدوية",
            "impact": "moderate",
            "detail": f"{meds} active medications increases adherence and interaction risk.",
            "detail_ar": f"تناول {meds} دواءً يزيد احتمالية التداخلات وصعوبة الالتزام.",
        })
    a1c = patient_dict["A1Cresult"]
    glu = patient_dict["max_glu_serum"]
    if a1c in (">7", ">8") or glu in (">200", ">300"):
        drivers.append({
            "factor": "Elevated Glycemic Markers",
            "factor_ar": "ارتفاع مؤشرات السكر",
            "impact": "moderate",
            "detail": f"Abnormal lab result (A1C: {a1c}, Glucose: {glu}).",
            "detail_ar": f"نتائج تحليل مرتفعة (A1C: {a1c}، الجلوكوز: {glu}).",
        })
    diags = patient_dict["number_diagnoses"]
    if diags >= 8:
        drivers.append({
            "factor": "Multimorbidity Count",
            "factor_ar": "تعدد التشخيصات",
            "impact": "moderate",
            "detail": f"{diags} recorded diagnoses increases post-discharge vulnerability.",
            "detail_ar": f"تسجيل {diags} تشخيصاً يزيد القابلية للانتكاس بعد الخروج.",
        })
    if not drivers:
        drivers.append({
            "factor": "Stable Baseline Profile",
            "factor_ar": "ملف سريري مستقر",
            "impact": "low",
            "detail": "No major acute utilization or polypharmacy flags triggered.",
            "detail_ar": "لا توجد مؤشرات خطورة مرتفعة في عدد الزيارات أو الأدوية.",
        })
    return drivers[:4]
