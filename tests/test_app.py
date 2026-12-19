import unittest
from fastapi.testclient import TestClient

from src.app import app
from src.preprocessing import map_diag_level1


class TestDiabCareApp(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.client = TestClient(app)

    def test_diag_mapping(self):
        self.assertEqual(map_diag_level1("250.83"), 4.0)
        self.assertEqual(map_diag_level1("414"), 1.0)
        self.assertEqual(map_diag_level1("V27"), 0.0)

    def test_root_serves_frontend(self):
        res = self.client.get("/")
        self.assertEqual(res.status_code, 200)
        self.assertIn("DiabCare", res.text)

    def test_health_endpoint(self):
        res = self.client.get("/api/health")
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertEqual(data["status"], "ok")
        self.assertEqual(data["models_loaded"], 4)

    def test_analytics_endpoint(self):
        res = self.client.get("/api/analytics")
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertIn("cohort_summary", data)
        self.assertIn("model_metrics", data)
        self.assertEqual(len(data["model_metrics"]), 4)

    def test_predict_endpoint(self):
        payload = {
            "age_group": 7,
            "gender": "Male",
            "race": "Caucasian",
            "time_in_hospital": 5,
            "num_procedures": 2,
            "num_medications": 16,
            "number_outpatient": 1,
            "number_emergency": 1,
            "number_inpatient": 1,
            "number_diagnoses": 7,
            "admission_type_id": 1,
            "discharge_disposition_id": 1,
            "admission_source_id": 7,
            "max_glu_serum": ">200",
            "A1Cresult": ">8",
            "primary_diag_category": 1.0,
            "medications": {"metformin": True, "insulin": True},
            "model_id": "random_forest",
        }
        res = self.client.post("/api/predict", json=payload)
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertIn("probability", data)
        self.assertIn("all_models", data)
        self.assertIn("drivers", data)


if __name__ == "__main__":
    unittest.main()
