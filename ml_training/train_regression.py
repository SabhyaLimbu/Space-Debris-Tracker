import os
import joblib
import pandas as pd
import numpy as np

from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LinearRegression, LogisticRegression
from sklearn.metrics import mean_squared_error, mean_absolute_error, r2_score, accuracy_score

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_DIR = os.path.join(BASE_DIR, "models")
os.makedirs(MODEL_DIR, exist_ok=True)

DATA_PATH = os.path.join(BASE_DIR, "train_data.csv")

FEATURE_COLUMNS = [
    "time_to_tca", "miss_distance", "relative_speed", "mahalanobis_distance",
    "relative_position_r", "relative_position_t", "relative_position_n",
    "relative_velocity_r", "relative_velocity_t", "relative_velocity_n",
    "t_sigma_r", "t_sigma_t", "t_sigma_n",
    "c_sigma_r", "c_sigma_t", "c_sigma_n"
]

REG_TARGET = "risk"
COLLISION_DISTANCE_THRESHOLD = 50

print("Loading dataset...")
df = pd.read_csv(DATA_PATH).dropna(subset=FEATURE_COLUMNS + [REG_TARGET])

X = df[FEATURE_COLUMNS]
y_reg = df[REG_TARGET]

# Create classification label
df["collision"] = (df["miss_distance"] < COLLISION_DISTANCE_THRESHOLD).astype(int)
y_cls = df["collision"]

X_train, X_val, y_reg_train, y_reg_val, y_cls_train, y_cls_val = train_test_split(
    X, y_reg, y_cls, test_size=0.2, random_state=42
)

# ================= REGRESSION =================
print("\nTraining regression model...")
reg_pipeline = Pipeline([
    ("imputer", SimpleImputer(strategy="median")),
    ("scaler", StandardScaler()),
    ("model", LinearRegression())
])

reg_pipeline.fit(X_train, y_reg_train)
reg_pred = reg_pipeline.predict(X_val)

print("Regression Performance")
print("RMSE:", np.sqrt(mean_squared_error(y_reg_val, reg_pred)))
print("MAE :", mean_absolute_error(y_reg_val, reg_pred))
print("R²  :", r2_score(y_reg_val, reg_pred))

joblib.dump(reg_pipeline, os.path.join(MODEL_DIR, "risk_regression.pkl"))

# ================= CLASSIFICATION =================
print("\nTraining collision classification model...")
cls_pipeline = Pipeline([
    ("imputer", SimpleImputer(strategy="median")),
    ("scaler", StandardScaler()),
    ("model", LogisticRegression(max_iter=3000))
])

cls_pipeline.fit(X_train, y_cls_train)
cls_pred = cls_pipeline.predict(X_val)

print("Classification Accuracy:", accuracy_score(y_cls_val, cls_pred))

joblib.dump(cls_pipeline, os.path.join(MODEL_DIR, "collision_classifier.pkl"))

print("\nModels saved successfully.")
