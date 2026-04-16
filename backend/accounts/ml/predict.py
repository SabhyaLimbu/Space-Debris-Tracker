import pandas as pd
import joblib
import os

MODEL_DIR = "ml/models/"

def prepare_features(df):
    drop_cols = [
        "event_id", "mission_id", "c_object_type", "risk", "max_risk_estimate"
    ]
    X = df.drop(columns=[c for c in drop_cols if c in df.columns], errors='ignore')
    X = X.select_dtypes(include=["int64", "float64"])
    X = X.fillna(X.median())
    return X

def load_models():
    logistic_path = os.path.join(MODEL_DIR, "logistic.pkl")
    regression_path = os.path.join(MODEL_DIR, "regression.pkl")
    
    logistic_model = joblib.load(logistic_path)
    regression_model = joblib.load(regression_path)
    
    return logistic_model, regression_model

def predict(df):
    X = prepare_features(df)
    logistic_model, regression_model = load_models()
    
    classification_preds = logistic_model.predict(X)
    classification_probs = logistic_model.predict_proba(X)[:, 1]  # Probability of positive class
    
    regression_preds = regression_model.predict(X)
    
    # Return predictions as a DataFrame
    results = df.copy()
    results["predicted_risk_class"] = classification_preds
    results["predicted_risk_prob"] = classification_probs
    results["predicted_max_risk_estimate"] = regression_preds
    
    return results

if __name__ == "__main__":
    # Example usage: load new data CSV to predict
    new_data = pd.read_csv("data/new_space_debris.csv")
    predictions = predict(new_data)
    print(predictions.head())
