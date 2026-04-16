import os
import joblib
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt

from sklearn.metrics import (
    mean_squared_error, mean_absolute_error, r2_score,
    accuracy_score, precision_score, recall_score, f1_score,
    confusion_matrix, classification_report,
    roc_auc_score, roc_curve, precision_recall_curve
)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_DIR = os.path.join(BASE_DIR, "models")

reg_model = joblib.load(os.path.join(MODEL_DIR, "risk_regression.pkl"))
cls_model = joblib.load(os.path.join(MODEL_DIR, "collision_classifier.pkl"))

df = pd.read_csv(os.path.join(BASE_DIR, "test_data.csv"))

FEATURE_COLUMNS = [
    "time_to_tca", "miss_distance", "relative_speed", "mahalanobis_distance",
    "relative_position_r", "relative_position_t", "relative_position_n",
    "relative_velocity_r", "relative_velocity_t", "relative_velocity_n",
    "t_sigma_r", "t_sigma_t", "t_sigma_n",
    "c_sigma_r", "c_sigma_t", "c_sigma_n"
]

X = df[FEATURE_COLUMNS]
y_reg = df["risk"]

df["collision"] = (df["miss_distance"] < 50).astype(int)
y_cls = df["collision"]

# ================= REGRESSION =================
print("\n=== Regression Performance ===")
reg_pred = reg_model.predict(X)

print("RMSE:", np.sqrt(mean_squared_error(y_reg, reg_pred)))
print("MAE :", mean_absolute_error(y_reg, reg_pred))
print("R²  :", r2_score(y_reg, reg_pred))

plt.scatter(y_reg, reg_pred, alpha=0.3)
plt.xlabel("Actual Risk")
plt.ylabel("Predicted Risk")
plt.title("Actual vs Predicted Risk")
plt.show()

# ================= CLASSIFICATION =================
print("\n=== Classification Performance ===")
cls_probs = cls_model.predict_proba(X)[:, 1]

precision, recall, thresholds = precision_recall_curve(y_cls, cls_probs)
f1_scores = 2 * (precision * recall) / (precision + recall + 1e-8)
best_threshold = thresholds[np.argmax(f1_scores)]

print("Best Threshold:", best_threshold)

cls_pred = (cls_probs >= best_threshold).astype(int)

print("Accuracy :", accuracy_score(y_cls, cls_pred))
print("Precision:", precision_score(y_cls, cls_pred, zero_division=0))
print("Recall   :", recall_score(y_cls, cls_pred, zero_division=0))
print("F1 Score :", f1_score(y_cls, cls_pred, zero_division=0))

print("\nConfusion Matrix:\n", confusion_matrix(y_cls, cls_pred))
print("\nClassification Report:\n", classification_report(y_cls, cls_pred, zero_division=0))

auc = roc_auc_score(y_cls, cls_probs)
print("ROC-AUC:", auc)

fpr, tpr, _ = roc_curve(y_cls, cls_probs)
plt.plot(fpr, tpr, label=f"AUC={auc:.3f}")
plt.plot([0,1],[0,1],'--')
plt.xlabel("False Positive Rate")
plt.ylabel("True Positive Rate")
plt.title("ROC Curve")
plt.legend()
plt.show()
