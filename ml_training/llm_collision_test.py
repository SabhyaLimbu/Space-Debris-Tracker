import pandas as pd
import time

from groq import Groq

from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    confusion_matrix,
    roc_auc_score,
)

# ── CONFIG ──────────────────────────────────────────────

GROQ_API_KEY = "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"

MODEL_NAME = "llama-3.3-70b-versatile" 

DATA_PATH = "test_data.csv"

client = Groq(api_key=GROQ_API_KEY)

# ── QUERY LLM ───────────────────────────────────────────

def query_llm(prompt, retries=3):

    for attempt in range(retries):

        try:

            response = client.chat.completions.create(
                model=MODEL_NAME,
                messages=[
                    {
                        "role": "system",
                        "content": (
                            "You are a satellite collision risk expert. "
                            "Reply ONLY with HIGH or LOW."
                        ),
                    },
                    {
                        "role": "user",
                        "content": prompt,
                    },
                ],
                temperature=0.1,
                max_tokens=5,
            )

            text = response.choices[0].message.content.strip().upper()

            return text

        except Exception as e:

            print(f"  Error: {e}")

            if attempt < retries - 1:
                time.sleep(5)

    return "LOW"

# ── LOAD DATA ───────────────────────────────────────────

print("Loading dataset...")

df = pd.read_csv(DATA_PATH)

print(f"Total rows: {len(df)}")

# ── TRUE LABELS ─────────────────────────────────────────

df["collision"] = (df["miss_distance"] < 1000).astype(int)

print(
    f"Collision distribution: "
    f"{df['collision'].value_counts().to_dict()}"
)

# ── BALANCED SAMPLE ─────────────────────────────────────

high_risk = df[df["collision"] == 1]
low_risk = df[df["collision"] == 0]

sample_high = high_risk.sample(min(15, len(high_risk)), random_state=42)
sample_low  = low_risk.sample(min(15, len(low_risk)), random_state=42)

df_sample = pd.concat(
    [sample_high, sample_low]
).sample(
    frac=1,
    random_state=42
).reset_index(drop=True)

print(
    f"Sample: "
    f"{df_sample['collision'].value_counts().to_dict()} "
    f"— {len(df_sample)} total"
)

# ── PREDICTIONS ─────────────────────────────────────────

print("\nRunning predictions...")

predictions = []
raw_responses = []

for i, (_, row) in enumerate(df_sample.iterrows(), 1):

    miss = round(float(row["miss_distance"]), 1)
    speed = round(float(row["relative_speed"]), 1)
    tca = round(float(row["time_to_tca"]), 2)

    true = int(row["collision"])

    print(
        f"  {i}/{len(df_sample)} "
        f"dist:{miss}km "
        f"speed:{speed}m/s "
        f"true:{'HIGH' if true else 'LOW'}",
        end=" → "
    )

    prompt = f"""You are a strict space debris collision safety officer.
Your job is to FLAG potential risks — when in doubt, say HIGH.

Conjunction event:
- Miss distance: {miss} km
- Relative speed: {speed} m/s
- Time to closest approach: {tca} days

Note: Anything under 5000 km at high speed is potentially dangerous in space.

Is this HIGH or LOW collision risk?
Reply ONE word only: HIGH or LOW"""

    result = query_llm(prompt)

    raw_responses.append(result[:50])

    if "HIGH" in result:
        predictions.append(1)
        print("HIGH")
    else:
        predictions.append(0)
        print(f"LOW (raw: {result[:30]})")

    time.sleep(1)

# ── EVALUATION ──────────────────────────────────────────

y_true = df_sample["collision"].values
y_pred = predictions

acc = accuracy_score(y_true, y_pred)

prec = precision_score(
    y_true,
    y_pred,
    zero_division=0
)

rec = recall_score(
    y_true,
    y_pred,
    zero_division=0
)

f1 = f1_score(
    y_true,
    y_pred,
    zero_division=0
)

print("\n" + "=" * 52)

print("      Groq LLM Classification Results")

print("=" * 52)

print(f"Model    : {MODEL_NAME}")

print(
    f"Samples  : {len(y_true)} "
    f"(8 HIGH + 7 LOW risk)"
)

print(
    "Threshold: miss_distance < 1000 km = HIGH risk"
)

print("-" * 52)

print(f"Accuracy : {acc:.4f} ({acc*100:.1f}%)")

print(f"Precision: {prec:.4f} ({prec*100:.1f}%)")

print(f"Recall   : {rec:.4f} ({rec*100:.1f}%)")

print(f"F1 Score : {f1:.4f} ({f1*100:.1f}%)")

if len(set(y_true)) > 1:

    auc = roc_auc_score(y_true, y_pred)

    print(f"ROC-AUC  : {auc:.4f} ({auc*100:.1f}%)")

cm = confusion_matrix(y_true, y_pred)

print("\nConfusion Matrix:")

if cm.shape == (2, 2):

    print(f"  True LOW  (correct): {cm[0][0]}")

    print(f"  False HIGH (wrong): {cm[0][1]}")

    print(f"  Missed HIGH:        {cm[1][0]}")

    print(f"  True HIGH (correct): {cm[1][1]}")

print(f"\n{cm}")

print("=" * 52)

print(
    f"\n✓ Use Accuracy {acc*100:.1f}% "
    f"in your Analytics page."
)

# ── SAVE RESULTS ────────────────────────────────────────

df_sample["llm_prediction"] = predictions

df_sample["llm_raw_response"] = raw_responses

df_sample["llm_model"] = MODEL_NAME

df_sample.to_csv("llm_results.csv", index=False)

print("\n✓ Saved to llm_results.csv")