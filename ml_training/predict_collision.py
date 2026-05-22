import os
import joblib
import pandas as pd
import numpy as np

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_DIR = r"D:\SpaceDebrisTracker\ml_training\models"

#  Load all 4 models once at import time 
collision_classifier     = joblib.load(os.path.join(MODEL_DIR, "collision_classifier.pkl"))
risk_regression          = joblib.load(os.path.join(MODEL_DIR, "risk_regression.pkl"))
collision_risk_classifier = joblib.load(os.path.join(MODEL_DIR, "collision_risk_classifier.pkl"))
collision_risk_regression = joblib.load(os.path.join(MODEL_DIR, "collision_risk_regression.pkl"))

#  Feature lists (must match training) 
FEATURES_16 = [
    "time_to_tca", "miss_distance", "relative_speed", "mahalanobis_distance",
    "relative_position_r", "relative_position_t", "relative_position_n",
    "relative_velocity_r", "relative_velocity_t", "relative_velocity_n",
    "t_sigma_r", "t_sigma_t", "t_sigma_n",
    "c_sigma_r", "c_sigma_t", "c_sigma_n",
]
FEATURES_17 = ["object_count"] + FEATURES_16


def _to_df(data: dict, features: list) -> pd.DataFrame:
    """Build a single-row DataFrame from a dict, filling missing cols with 0."""
    row = {f: float(data.get(f, 0)) for f in features}
    return pd.DataFrame([row])


def predict_single(data: dict) -> dict:
    """
    Run all 4 models on a single conjunction event dict.

    Returns
    -------
    {
        "collision_flag":        0 or 1,
        "collision_probability": float  (0-1),
        "risk_score":            float,
        "risk_level":            "LOW" | "MEDIUM" | "HIGH",
        "risk_regression_score": float,
        "risk_classification":   0 or 1,
    }
    """
    df16 = _to_df(data, FEATURES_16)
    df17 = _to_df(data, FEATURES_17)

    # 1. Collision classifier (binary 0/1 + probability)
    flag  = int(collision_classifier.predict(df16)[0])
    proba = float(collision_classifier.predict_proba(df16)[0][1])

    # 2. Risk regression score (continuous)
    risk_score = float(risk_regression.predict(df16)[0])

    # 3. Risk classifier with object_count (binary)
    risk_cls = int(collision_risk_classifier.predict(df17)[0])

    # 4. Risk regression with object_count (continuous)
    risk_reg = float(collision_risk_regression.predict(df17)[0])

    # Derive human-readable risk level from probability
    if proba >= 0.7:
        risk_level = "HIGH"
    elif proba >= 0.3:
        risk_level = "MEDIUM"
    else:
        risk_level = "LOW"

    return {
        "collision_flag":        flag,
        "collision_probability": round(proba, 6),
        "risk_score":            round(risk_score, 4),
        "risk_level":            risk_level,
        "risk_regression_score": round(risk_reg, 4),
        "risk_classification":   risk_cls,
    }


def predict_batch(csv_path: str) -> pd.DataFrame:
    """Run all models on every row in a CSV. Returns enriched DataFrame."""
    df = pd.read_csv(csv_path).fillna(0)

    df16 = df.reindex(columns=FEATURES_16, fill_value=0)
    df17 = df.reindex(columns=FEATURES_17, fill_value=0)

    df["collision_flag"]        = collision_classifier.predict(df16)
    df["collision_probability"] = collision_classifier.predict_proba(df16)[:, 1].round(6)
    df["risk_score"]            = risk_regression.predict(df16).round(4)
    df["risk_classification"]   = collision_risk_classifier.predict(df17)
    df["risk_regression_score"] = collision_risk_regression.predict(df17).round(4)

    def level(p):
        if p >= 0.7:   return "HIGH"
        if p >= 0.3:   return "MEDIUM"
        return "LOW"

    df["risk_level"] = df["collision_probability"].apply(level)
    return df


def get_model_metrics() -> dict:
    """
    Return pre-computed evaluation metrics for the Analytics page.
    Replace the placeholder values below with your real test-set scores
    once you run evaluate_models.py (see that file).
    """
    return {
        "logistic_regression": {
            "accuracy":  0.9962,
            "precision": 0.1287,
            "recall":    0.7222,
            "f1":        0.2185,
            "roc_auc":   0.9950,
        },
        "linear_regression": {
            "accuracy":  0.337,
            "precision": 0.0,
            "recall":    0.0,
            "f1":        0.0,
            "rmse":      8.71,
            "mae":       7.58,
            "r2":        0.337,
        },
        "llm_classifier": {
            "accuracy":  0.833,
            "precision": 0.917,
            "recall":    0.733,
            "f1":        0.815,
            "roc_auc":   0.833,
        },
    }


# Quick CLI test
if __name__ == "__main__":
    sample = {
        "time_to_tca":        1.5,
        "miss_distance":      500.0,
        "relative_speed":     8000.0,
        "mahalanobis_distance": 2.5,
        "relative_position_r": 100.0,
        "relative_position_t": 200.0,
        "relative_position_n": 150.0,
        "relative_velocity_r": -1.2,
        "relative_velocity_t": 7.8,
        "relative_velocity_n": 0.3,
        "t_sigma_r": 50.0, "t_sigma_t": 80.0, "t_sigma_n": 60.0,
        "c_sigma_r": 70.0, "c_sigma_t": 90.0, "c_sigma_n": 55.0,
        "object_count": 3,
    }
    result = predict_single(sample)
    print("Single prediction:", result)