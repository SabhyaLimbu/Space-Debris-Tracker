import os
import joblib
import pandas as pd
import numpy as np

from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix, roc_auc_score
from imblearn.over_sampling import SMOTE 

# PATHS 
BASE_DIR  = os.path.dirname(os.path.abspath(__file__))
MODEL_DIR = os.path.join(BASE_DIR, "models")
os.makedirs(MODEL_DIR, exist_ok=True)

DATA_PATH = os.path.join(BASE_DIR, "train_data.csv")

#  FEATURES
FEATURE_COLUMNS = [
    "time_to_tca", "miss_distance", "relative_speed", "mahalanobis_distance",
    "relative_position_r", "relative_position_t", "relative_position_n",
    "relative_velocity_r", "relative_velocity_t", "relative_velocity_n",
    "t_sigma_r", "t_sigma_t", "t_sigma_n",
    "c_sigma_r", "c_sigma_t", "c_sigma_n"
]

# LOAD DATA 
print("Loading dataset...")
df = pd.read_csv(DATA_PATH).dropna(subset=FEATURE_COLUMNS)

# CREATE TARGET
COLLISION_DISTANCE_THRESHOLD = 50
df["collision"] = (df["miss_distance"] < COLLISION_DISTANCE_THRESHOLD).astype(int)

X = df[FEATURE_COLUMNS]
y = df["collision"]

print("Class distribution BEFORE SMOTE:")
print(y.value_counts())

#SPLIT FIRST (before SMOTE) 
# IMPORTANT: always split BEFORE applying SMOTE
# so test set is not contaminated with synthetic samples
X_train, X_val, y_train, y_val = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)

# ================= APPLY SMOTE ON TRAIN ONLY =================
print("\nApplying SMOTE to balance training data...")

# Impute missing values before SMOTE (SMOTE can't handle NaN)
from sklearn.impute import SimpleImputer
imputer = SimpleImputer(strategy="median")
X_train_imp = imputer.fit_transform(X_train)
X_val_imp   = imputer.transform(X_val)

smote = SMOTE(random_state=42, k_neighbors=3)
X_train_bal, y_train_bal = smote.fit_resample(X_train_imp, y_train)

print("Class distribution AFTER SMOTE:")
print(pd.Series(y_train_bal).value_counts())

# ================= MODEL PIPELINE (without imputer since already done) =================
print("\nTraining logistic regression with balanced data...")

cls_pipeline = Pipeline([
    ("scaler", StandardScaler()),
    ("model", LogisticRegression(max_iter=3000, class_weight="balanced", C=0.1))
])

cls_pipeline.fit(X_train_bal, y_train_bal)

# EVALUATION 
y_pred  = cls_pipeline.predict(X_val_imp)
y_probs = cls_pipeline.predict_proba(X_val_imp)[:, 1]

print("\n=== Validation Performance (on original unbalanced test set) ===")
print("Accuracy :", accuracy_score(y_val, y_pred))
print("ROC-AUC  :", roc_auc_score(y_val, y_probs))
print("\nConfusion Matrix:\n", confusion_matrix(y_val, y_pred))
print("\nClassification Report:\n", classification_report(y_val, y_pred, zero_division=0))

# SAVE
# Save pipeline WITH imputer so predict_collision.py works correctly
from imblearn.pipeline import Pipeline as ImbPipeline

full_pipeline = Pipeline([
    ("imputer", SimpleImputer(strategy="median")),
    ("scaler",  StandardScaler()),
    ("model",   cls_pipeline.named_steps["model"])
])

# Fit full pipeline on balanced data for saving
# (we already have the fitted model, just wrap it)
full_pipeline.fit(X_train_bal, y_train_bal)

model_path = os.path.join(MODEL_DIR, "collision_classifier.pkl")
joblib.dump(full_pipeline, model_path)
print(f"\nCollision classifier (SMOTE) saved at: {model_path}")

# ================= VERIFY =================
loaded = joblib.load(model_path)
sample = pd.DataFrame([{f: 0.0 for f in FEATURE_COLUMNS}])
prob   = loaded.predict_proba(sample)[0][1]
print(f"Quick test — collision probability on zero input: {prob:.4f}")
print("\nDone! Now run evaluate_models.py to get new metrics for Analytics page.")