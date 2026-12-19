import json
import os
from typing import Dict, Literal
import joblib
import uvicorn
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from src.preprocessing import compute_clinical_drivers, encode_single_patient

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODELS_PATH = os.path.join(ROOT_DIR, "models", "models.joblib")
METADATA_PATH = os.path.join(ROOT_DIR, "reports", "metadata.json")
STATIC_DIR = os.path.join(ROOT_DIR, "static")

app = FastAPI(
    title="DiabCare Readmission Risk API",
    description="30-day hospital readmission risk prediction for diabetic patients",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

bundle = None
metadata = None


def get_assets():
    global bundle, metadata
    if bundle is None:
        if not os.path.exists(MODELS_PATH):
            raise RuntimeError("models/models.joblib not found. Run: python -m src.train")
        bundle = joblib.load(MODELS_PATH)
    if metadata is None:
        if not os.path.exists(METADATA_PATH):
            raise RuntimeError("reports/metadata.json not found. Run: python -m src.train")
        with open(METADATA_PATH, "r", encoding="utf-8") as f:
            metadata = json.load(f)
    return bundle, metadata


class PatientInput(BaseModel):
    age_group: int = Field(7, ge=1, le=10)
    gender: Literal["Female", "Male"] = "Female"
    race: Literal["Caucasian", "AfricanAmerican", "Hispanic", "Asian", "Other"] = "Caucasian"
    time_in_hospital: int = Field(0, ge=0, le=14)
    num_procedures: int = Field(0, ge=0, le=6)
    num_medications: int = Field(0, ge=0, le=81)
    number_outpatient: int = Field(0, ge=0, le=42)
    number_emergency: int = Field(0, ge=0, le=76)
    number_inpatient: int = Field(0, ge=0, le=21)
    number_diagnoses: int = Field(0, ge=0, le=16)
    admission_type_id: int = Field(1)
    discharge_disposition_id: int = Field(1)
    admission_source_id: int = Field(7)
    max_glu_serum: Literal["None", "Norm", ">200", ">300"] = "None"
    A1Cresult: Literal["None", "Norm", ">7", ">8"] = "None"
    primary_diag_category: float = Field(4.0)
    secondary_diag_category: float = Field(4.0)
    tertiary_diag_category: float = Field(4.0)
    medical_specialty: str = Field("?")
    medications: Dict[str, bool] = Field(default_factory=lambda: {"metformin": True, "insulin": True})
    model_id: Literal["random_forest", "decision_tree", "logistic_regression", "hist_gradient_boosting"] = "random_forest"


@app.get("/api/health")
def health():
    _, meta = get_assets()
    return {"status": "ok", "models_loaded": len(meta["model_metrics"])}


@app.get("/api/analytics")
def analytics():
    _, meta = get_assets()
    return meta


@app.post("/api/predict")
def predict(patient: PatientInput):
    try:
        b, _ = get_assets()
    except RuntimeError as e:
        raise HTTPException(status_code=503, detail=str(e))

    payload = patient.model_dump()
    X_vec = encode_single_patient(payload, b["feature_cols"], b["scaler_stats"])
    all_predictions = {}
    for key, clf in b["models"].items():
        prob = float(clf.predict_proba(X_vec)[0][1])
        all_predictions[key] = {
            "probability": round(prob * 100, 1),
            "predicted_class": int(prob >= 0.5),
        }

    selected = all_predictions[patient.model_id]
    prob_pct = selected["probability"]
    risk_tier = "high" if prob_pct >= 60 else "moderate" if prob_pct >= 35 else "low"

    return {
        "model_id": patient.model_id,
        "probability": prob_pct,
        "predicted_class": selected["predicted_class"],
        "risk_tier": risk_tier,
        "all_models": all_predictions,
        "drivers": compute_clinical_drivers(payload),
    }


if os.path.isdir(STATIC_DIR):
    app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")


@app.get("/")
def serve_frontend():
    index_path = os.path.join(STATIC_DIR, "index.html")
    if os.path.exists(index_path):
        return FileResponse(index_path)
    return {"message": "DiabCare API is running. Build frontend into static/ or run Vite dev server."}


if __name__ == "__main__":
    uvicorn.run("src.app:app", host="127.0.0.1", port=8000, reload=False)
