from django.core.management.base import BaseCommand
from pathlib import Path
import pandas as pd
import numpy as np
import joblib

from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression, LinearRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import roc_auc_score, mean_squared_error

BASE_DIR = Path(__file__).resolve().parents[4]
DATA_PATH = BASE_DIR / "data" / "conjunction_data.csv"
MODEL_DIR = BASE_DIR / "accounts" / "ml" / "models"
MODEL_DIR.mkdir(parents=True, exist_ok=True)

class Command(BaseCommand):
    help = "Train logistic & regression models"

    def handle(self, *args, **kwargs):
        df = pd.read_csv(DATA_PATH)

        # Drop non-features
        df = df.drop(columns=["event_id", "mission_id"], errors="ignore")

        # Fill missing values
        df = df.fillna(df.median(numeric_only=True))

        # =====================
        # Logistic Regression
        # =====================
        df["high_risk"] = (df["risk"] > 1e-4).astype(int)

        X = df.drop(columns=["risk", "high_risk"])
        y_class = df["high_risk"]

        X_train, X_test, y_train, y_test = train_test_split(
            X, y_class, test_size=0.2, stratify=y_class, random_state=42
        )

        logistic_model = Pipeline([
            ("scaler", StandardScaler()),
            ("clf", LogisticRegression(
                max_iter=1000,
                class_weight="balanced"
            ))
        ])

        logistic_model.fit(X_train, y_train)

        auc = roc_auc_score(
            y_test,
            logistic_model.predict_proba(X_test)[:, 1]
        )

        joblib.dump(logistic_model, MODEL_DIR / "logistic.pkl")

        self.stdout.write(
            self.style.SUCCESS(f"Logistic model trained | AUC={auc:.3f}")
        )

        # =====================
        # Linear Regression
        # =====================
        y_reg = df["risk"]

        X_train, X_test, y_train, y_test = train_test_split(
            X, y_reg, test_size=0.2, random_state=42
        )

        regression_model = Pipeline([
            ("scaler", StandardScaler()),
            ("reg", LinearRegression())
        ])

        regression_model.fit(X_train, y_train)

        rmse = mean_squared_error(
            y_test,
            regression_model.predict(X_test),
            squared=False
        )

        joblib.dump(regression_model, MODEL_DIR / "regression.pkl")

        self.stdout.write(
            self.style.SUCCESS(f"Regression model trained | RMSE={rmse:.3e}")
        )
