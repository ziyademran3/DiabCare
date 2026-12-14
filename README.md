# DiabCare — Hospital Readmission Risk Prediction for Diabetic Patients

End-to-end machine learning web application for predicting 30-day hospital readmission risk (`<30` days) among diabetic patients using `diabetic_data.csv` and three trained classifiers (**Random Forest**, **Decision Tree**, and **Logistic Regression**).

## Project Structure

```text
DiabCare/
├── data/               # Raw dataset (diabetic_data.csv)
├── models/             # Serialized scikit-learn models (models.joblib)
├── notebooks/          # Original exploratory notebook (hospital_final.ipynb)
├── reports/            # Cohort statistics & model evaluation metrics (metadata.json)
├── src/                # Application server, preprocessing, and training pipeline
│   ├── app.py
│   ├── preprocessing.py
│   └── train.py
├── static/             # Vanilla HTML, CSS, and JavaScript frontend
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── tests/              # Unit & API integration tests
├── requirements.txt    # Python dependencies
└── README.md
```

## Quick Start

1. **Install Python dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

2. **(Optional) Retrain models from `data/diabetic_data.csv`:**
   ```bash
   python -m src.train
   ```

3. **Run the application:**
   ```bash
   python -m src.app
   ```
   Open your browser at `http://127.0.0.1:8000/`.

4. **Run tests:**
   ```bash
   python -m unittest discover -s tests -v
   ```
