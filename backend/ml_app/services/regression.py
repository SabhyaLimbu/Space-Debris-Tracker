import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_squared_error

def train_regression_model(csv_path, target_column):
    df = pd.read_csv(csv_path)

    #  Debug: see what columns exist
    print("CSV columns:", df.columns.tolist())

    #  Select ONLY numeric columns
    numeric_df = df.select_dtypes(include=["number"])

    #  Remove target from features
    if target_column not in numeric_df.columns:
        return {"error": f"Target column '{target_column}' is not numeric"}

    X = numeric_df.drop(columns=[target_column])
    y = numeric_df[target_column]

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )

    model = LinearRegression()
    model.fit(X_train, y_train)

    preds = model.predict(X_test)
    mse = mean_squared_error(y_test, preds)

    return {
        "mse": mse,
        "features_used": list(X.columns),
        "rows_used": len(df)
    }
