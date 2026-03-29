import pandas as pd

from ensemble import compute_redthread_score

# -----------------------------
# Example single startup input
# -----------------------------
startup = {
    "stage": "Series A",

    # Behavioral
    "burnout_score": 0.78,
    "stability_score": 0.55,
    "execution_velocity": 0.60,

    # Organizational
    "attrition_risk": 0.42,
    "pipeline_velocity": 0.50,

    # Churn
    "deal_aging_score": 0.65,

    # Financial
    "monthly_burn": 120000,
    "runway_months": 6,
    "burn_volatility": 0.7,
    "mrr_growth_rate": 0.1
}

# -----------------------------
# MOCK risk probabilities
# (replace with real model outputs later)
# -----------------------------
behavioral_risk = 0.88
organizational_risk = 0.74
churn_risk = 0.69
financial_risk = 0.62

# -----------------------------
# Final Ensemble Score
# -----------------------------
final_score = compute_redthread_score(
    stage=startup["stage"],
    behavioral_risk=behavioral_risk,
    organizational_risk=organizational_risk,
    churn_risk=churn_risk,
    financial_risk=financial_risk
)

print("RedThread Risk Score:", final_score)
