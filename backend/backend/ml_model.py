import pickle
import numpy as np
import os
from sklearn.linear_model import LinearRegression
import pandas as pd
from astropy.io import fits

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# Example: train and save model (done offline)
def train_model():
    dataset_path = os.path.join(BASE_DIR, "data", "dataset.txt")
    df = pd.read_csv(dataset_path, sep="\t")
    X = df[["size", "velocity", "orbit_altitude"]]
    y = df["predicted_risk"]  # replace with actual target column
    model = LinearRegression().fit(X, y)
    with open(os.path.join(BASE_DIR, "regression_model.pkl"), "wb") as f:
        pickle.dump(model, f)

# Predict function
def predict_risk(data):
    model_path = os.path.join(BASE_DIR, "regression_model.pkl")
    with open(model_path, "rb") as f:
        model = pickle.load(f)
    X = np.array([[data["size"], data["velocity"], data["orbit_altitude"]]])
    return model.predict(X)[0]

# Read FITS file and convert to pandas DataFrame
def read_fits_file(file_name):
    file_path = os.path.join(BASE_DIR, "data", file_name)
    hdul = fits.open(file_path)
    # usually data is in HDU 1
    df = pd.DataFrame(hdul[1].data)
    hdul.close()
    return df
