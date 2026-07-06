import pandas as pd

from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import classification_report

# Load data
df = pd.read_csv("data/processed/behavioral_features.csv")

# Encode stage
df["stage_encoded"] = df["stage"].map({
    "Seed": 0,
    "Series A": 1,
    "Series B": 2
})

# Features & target
X = df[
    [
        "burnout_score",
        "stability_score",
        "execution_velocity",
        "stage_encoded"
    ]
]

y = df["risk_label"]

# Train-test split
X_train, X_test, y_train, y_test = train_test_split(
    X, y,
    test_size=0.2,
    random_state=42,
    stratify=y
)

# Scale
scaler = StandardScaler()
X_train_scaled = scaler.fit_transform(X_train)
X_test_scaled = scaler.transform(X_test)

# Model
model = LogisticRegression(
    max_iter=1000,
    class_weight="balanced"
)

model.fit(X_train_scaled, y_train)

# Evaluate
y_pred = model.predict(X_test_scaled)

print("Behavioral Risk Model")
print(classification_report(y_test, y_pred))

def get_behavioral_risk(model, X_sample):
    """
    Returns behavioral risk probability (0–1)
    """
    return model.predict_proba(X_sample)[0][1]

# Feature impact
importance = pd.DataFrame({
    "feature": X.columns,
    "coefficient": model.coef_[0]
}).sort_values(by="coefficient", ascending=False)

print("\nFeature impact on behavioral risk:")
print(importance)

import joblib

joblib.dump(model, "models/artifacts/behavioral_model.pkl")
joblib.dump(scaler, "models/artifacts/behavioral_scaler.pkl")