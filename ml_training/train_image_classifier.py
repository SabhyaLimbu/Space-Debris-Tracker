import os
import ast
import joblib
import numpy as np
import pandas as pd

from PIL import Image
from sklearn.ensemble import IsolationForest
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline

# ================= PATHS =================
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_DIR = os.path.join(BASE_DIR, "models")
os.makedirs(MODEL_DIR, exist_ok=True)

CSV_PATH = os.path.join(BASE_DIR, "train_classification.csv")
IMAGE_DIR = os.path.join(BASE_DIR, "train_images")

# ================= IMAGE FEATURE EXTRACTION =================
def extract_image_features(path):
    try:
        img = Image.open(path).convert("L")
        img = np.array(img)
    except:
        return np.zeros(5)

    return [
        img.mean(),
        img.std(),
        img.max(),
        img.min(),
        np.sum(img > 200)
    ]

print("Training image anomaly detection model...")

# ================= LOAD DATA =================
df = pd.read_csv(CSV_PATH)

# Parse bounding boxes (kept for traceability, not labels)
df["bboxes"] = df["bboxes"].apply(ast.literal_eval)

df["image_path"] = df["ImageID"].apply(
    lambda x: os.path.join(IMAGE_DIR, f"{x}.png")
)

# ================= FEATURE EXTRACTION =================
X = np.vstack(df["image_path"].apply(extract_image_features))

print(f"Total images used for training: {X.shape[0]}")

# ================= MODEL =================
pipeline = Pipeline([
    ("scaler", StandardScaler()),
    ("model", IsolationForest(
        n_estimators=200,
        contamination=0.05,   # assume 5% anomalies
        random_state=42
    ))
])

pipeline.fit(X)

joblib.dump(pipeline, os.path.join(MODEL_DIR, "debris_image_anomaly_model.pkl"))

print("Image anomaly detection model trained and saved")
