import pandas as pd
import joblib
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline
from sklearn.linear_model import LogisticRegression, LinearRegression
from sklearn.metrics import accuracy_score, mean_squared_error

MODEL_DIR = "ml/models/"

def load_data(csv_path):
    df = pd.read_csv(csv_path)
    return df


def prepare_features(df, target):
    # Drop non-numeric & ID columns
    drop_cols = [
        "event_id", "mission_id", "c_object_type"
    ]
    X = df.drop(columns=[target] + [c for c in drop_cols if c in df.columns])
    y = df[target]

    # Keep only numeric columns
    X = X.select_dtypes(include=["int64", "float64"])

    # Fill missing values
    X = X.fillna(X.median())

    return X, y


def train_logistic_model(df):
    X, y = prepare_features(df, target="risk")

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )

    pipeline = Pipeline([
        ("scaler", StandardScaler()),
        ("model", LogisticRegression(max_iter=1000))
    ])

    pipeline.fit(X_train, y_train)

    preds = pipeline.predict(X_test)
    acc = accuracy_score(y_test, preds)

    joblib.dump(pipeline, MODEL_DIR + "logistic.pkl")

    return acc


def train_regression_model(df):
    X, y = prepare_features(df, target="max_risk_estimate")

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )

    model = Pipeline([
        ("scaler", StandardScaler()),
        ("model", LinearRegression())
    ])

    model.fit(X_train, y_train)

    preds = model.predict(X_test)
    mse = mean_squared_error(y_test, preds)

    joblib.dump(model, MODEL_DIR + "regression.pkl")

    return mse


def train_all(csv_path):
    df = load_data(csv_path)

    logistic_acc = train_logistic_model(df)
    regression_mse = train_regression_model(df)

    return {
        "logistic_accuracy": logistic_acc,
        "regression_mse": regression_mse
    }
