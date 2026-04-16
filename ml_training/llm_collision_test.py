import pandas as pd
import requests
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, confusion_matrix

# CONFIG 
HF_TOKEN = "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"  

API_URL = "https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.2"
headers = {"Authorization": f"Bearer {HF_TOKEN}"}

DATA_PATH = "test_data.csv"

#  FUNCTION TO QUERY LLM 
def query_llm(prompt):
    try:
        response = requests.post(API_URL, headers=headers, json={"inputs": prompt})
        data = response.json()

        # Handle model loading or API error
        if isinstance(data, dict) and "error" in data:
            print("HF API error:", data["error"])
            return "LOW"  # safe fallback

        # Normal output
        if isinstance(data, list) and "generated_text" in data[0]:
            return data[0]["generated_text"]

        print("Unexpected response format:", data)
        return "LOW"

    except Exception as e:
        print("Request failed:", e)
        return "LOW"

#LOAD DATA 
df = pd.read_csv(DATA_PATH)

# Create true label same way as logistic model
df["collision"] = (df["miss_distance"] < 50).astype(int)

# Use small sample (free API is slow)
df_sample = df.sample(15, random_state=42)

predictions = []

# LLM PREDICTION LOOP
for i, (_, row) in enumerate(df_sample.iterrows(), 1):
    print(f"Processing sample {i}/{len(df_sample)}...")

    prompt = f"""
You are an orbital safety assistant.

Time to closest approach: {row['time_to_tca']} seconds
Miss distance: {row['miss_distance']} km
Relative speed: {row['relative_speed']} km/s

Is this encounter HIGH collision risk or LOW collision risk?
Answer ONLY HIGH or LOW.
"""

    result = query_llm(prompt).upper()

    if "HIGH" in result:
        predictions.append(1)
    else:
        predictions.append(0)

#  EVALUATION 
y_true = df_sample["collision"].values
y_pred = predictions

print("\nHugging Face LLM Classification Results")
print("Accuracy :", accuracy_score(y_true, y_pred))
print("Precision:", precision_score(y_true, y_pred, zero_division=0))
print("Recall   :", recall_score(y_true, y_pred, zero_division=0))
print("F1 Score :", f1_score(y_true, y_pred, zero_division=0))
print("\nConfusion Matrix:\n", confusion_matrix(y_true, y_pred))

# Save results for report
df_sample["llm_prediction"] = predictions
df_sample.to_csv("llm_results.csv", index=False)

print("\nResults saved to llm_results.csv")
