import pandas as pd
import joblib
import os

# Import from your local ml module
from ml.ensemble import compute_redthread_score

# --- BULLETPROOF PATHING ---
# This finds the exact folder this script is currently living in
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
ARTIFACTS_DIR = os.path.join(BASE_DIR, "artifacts")

# --- LOAD MODELS ONCE AT STARTUP ---
try:
    churn_model = joblib.load(os.path.join(ARTIFACTS_DIR, "churn_model.pkl"))
    financial_model = joblib.load(os.path.join(ARTIFACTS_DIR, "financial_model.pkl"))
    org_model = joblib.load(os.path.join(ARTIFACTS_DIR, "org_model.pkl"))
    behavioral_model = joblib.load(os.path.join(ARTIFACTS_DIR, "behavioral_model.pkl"))

    financial_scaler = joblib.load(os.path.join(ARTIFACTS_DIR, "financial_scaler.pkl"))
    org_scaler = joblib.load(os.path.join(ARTIFACTS_DIR, "org_scaler.pkl"))
    behavioral_scaler = joblib.load(os.path.join(ARTIFACTS_DIR, "behavioral_scaler.pkl"))
    
    # IMPORTANT: You need to train and save a churn_scaler.pkl! 
    # For now, I am commenting it out so your app doesn't crash.
    # churn_scaler = joblib.load(os.path.join(ARTIFACTS_DIR, "churn_scaler.pkl"))
except FileNotFoundError as e:
    print(f"CRITICAL ERROR: Missing ML Artifact. {e}")
    # In a real app, you might want to raise an exception here so the server won't boot 
    # if it's missing its brain.

stage_map = {"Seed": 0, "Series A": 1, "Series B": 2}

def interpret_risk(risks: dict):
    """
    Identifies the top 2 risk factors and generates explanations.
    """
    sorted_risks = sorted(risks.items(), key=lambda x: x[1], reverse=True)
    primary_drivers = [r[0] for r in sorted_risks[:2]]

    explanation_map = {
        "behavioral": "Team burnout and human stress signals are high.",
        "organizational": "Execution velocity and pipeline coordination are slowing.",
        "churn": "Customer retention indicators are flashing warning signs.",
        "financial": "Runway and burn volatility indicate structural cash flow issues."
    }

    recommendation_map = {
        "behavioral": "Mandate mandatory PTO and redistribute critical engineering tasks.",
        "organizational": "Audit the PR review process and eliminate cross-team blockers.",
        "churn": "Implement aggressive customer success outreach for at-risk accounts.",
        "financial": "Freeze non-essential hiring and optimize cloud infrastructure spend."
    }

    explanations = [explanation_map[d] for d in primary_drivers]
    recommendations = [recommendation_map[d] for d in primary_drivers]

    return primary_drivers, explanations, recommendations


def run_redthread(startup_data: dict):
    """
    Takes the raw dictionary from the API, runs the 4 ML agents, 
    and returns the final risk breakdown.
    """
    stage = startup_data["stage"]
    stage_encoded = stage_map.get(stage, 0) # Default to Seed if missing

    # ---------- Behavioral Agent ----------
    X_behavioral = pd.DataFrame([[
        startup_data["burnout_score"],
        startup_data["stability_score"],
        startup_data["execution_velocity"],
        stage_encoded
    ]], columns=["burnout_score", "stability_score", "execution_velocity", "stage_encoded"])

    X_beh_scaled = behavioral_scaler.transform(X_behavioral)
    behavioral_risk = behavioral_model.predict_proba(X_beh_scaled)[0][1]

    # ---------- Organizational Agent ----------
    X_org = pd.DataFrame([[
        startup_data["attrition_risk"],
        startup_data["execution_velocity"],
        startup_data["pipeline_velocity"],
        stage_encoded
    ]], columns=["attrition_risk", "execution_velocity", "pipeline_velocity", "stage_encoded"])

    X_org_scaled = org_scaler.transform(X_org)
    organizational_risk = org_model.predict_proba(X_org_scaled)[0][1]

    # ---------- Churn Agent ----------
    X_churn = pd.DataFrame([[
        startup_data["pipeline_velocity"],
        startup_data["deal_aging_score"],
        startup_data["execution_velocity"],
        stage_encoded
    ]], columns=["pipeline_velocity", "deal_aging_score", "execution_velocity", "stage_encoded"])

    # NOTE: Add churn_scaler.transform(X_churn) here once you retrain your churn model
    churn_risk = churn_model.predict_proba(X_churn)[0][1]

    # ---------- Financial Agent ----------
    X_financial = pd.DataFrame([[
        startup_data["monthly_burn"],
        startup_data["runway_months"],
        startup_data["burn_volatility"],
        startup_data["mrr_growth_rate"],
        stage_encoded
    ]], columns=["monthly_burn", "runway_months", "burn_volatility", "mrr_growth_rate", "stage_encoded"])

    X_fin_scaled = financial_scaler.transform(X_financial)
    financial_risk = financial_model.predict_proba(X_fin_scaled)[0][1]

    # ---------- Final Assembly ----------
    risk_breakdown = {
        "behavioral": float(behavioral_risk),
        "organizational": float(organizational_risk),
        "churn": float(churn_risk),
        "financial": float(financial_risk),
    }

    final_score = compute_redthread_score(
        stage=stage,
        behavioral_risk=behavioral_risk,
        organizational_risk=organizational_risk,
        churn_risk=churn_risk,
        financial_risk=financial_risk
    )

    return {
        "redthread_score": final_score,
        "risk_breakdown": risk_breakdown
    }