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

    # Load metadata: threshold + feature list for financial and org models
    financial_meta = joblib.load(os.path.join(ARTIFACTS_DIR, "financial_meta.pkl"))
    org_meta       = joblib.load(os.path.join(ARTIFACTS_DIR, "org_meta.pkl"))

    FINANCIAL_THRESHOLD = financial_meta["threshold"]
    ORG_THRESHOLD       = org_meta["threshold"]
    
    # IMPORTANT: You need to train and save a churn_scaler.pkl! 
    # For now, I am commenting it out so your app doesn't crash.
    # churn_scaler = joblib.load(os.path.join(ARTIFACTS_DIR, "churn_scaler.pkl"))
except FileNotFoundError as e:
    print(f"CRITICAL ERROR: Missing ML Artifact. {e}")
    # In a real app, you might want to raise an exception here so the server won't boot 
    # if it's missing its brain.

stage_map = {"Seed": 0, "Series A": 1, "Series B": 2}

import openai
import numpy as np

def interpret_risk(risks: dict, openai_api_key: str = None, full_payload: dict = None):
    """
    Identifies the top 2 risk factors and generates explanations.
    Uses OpenAI (if key provided) to dynamically generate the text.
    """
    sorted_risks = sorted(risks.items(), key=lambda x: x[1], reverse=True)
    primary_drivers = [r[0] for r in sorted_risks[:2]]

    if openai_api_key:
        if openai_api_key == "demo":
            return (
                primary_drivers, 
                ["[AI DEMO] Analysis detects systemic workflow clogs affecting deployment speeds.", "[AI DEMO] Warning: Immediate cash infusion needed due to unexpected server scaling costs."], 
                ["[AI DEMO] Host an alignment meeting to unblock PR reviews.", "[AI DEMO] Immediately pause unessential vendor contracts."]
            )
            
        try:
            openai.api_key = openai_api_key
            prompt = f"Write two highly specific, one-sentence explanations highlighting the risks in these categories: {primary_drivers}. Data context: {full_payload}. Then provide two independent, highly specific recommended actions (one sentence each)."
            
            response = openai.ChatCompletion.create(
                model="gpt-4o",
                messages=[{"role": "system", "content": "You are a ruthless, highly technical startup risk analyst. Be incredibly concise. Return exactly 4 lines separated by newlines: Explanation 1, Explanation 2, Recommendation 1, Recommendation 2."},
                          {"role": "user", "content": prompt}]
            )
            lines = response["choices"][0]["message"]["content"].strip().split("\n")
            lines = [l for l in lines if l.strip()] # Filter out empty lines
            
            if len(lines) >= 4:
                return primary_drivers, [lines[0], lines[1]], [lines[2], lines[3]]
        except Exception as e:
            print(f"OpenAI API Error: {e}")
            # Fall back to static map below

    # --- FALLBACK STATIC MAP ---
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


def _build_financial_features(startup_data: dict, stage_encoded: int) -> pd.DataFrame:
    """
    Computes all 12 financial features expected by the new financial model.
    Mirrors the feature engineering done in ml/training/financial.py.
    """
    monthly_burn          = float(startup_data["monthly_burn"])
    runway_months         = float(startup_data["runway_months"])
    burn_volatility       = float(startup_data["burn_volatility"])
    mrr_growth_rate       = float(startup_data["mrr_growth_rate"])
    gross_margin          = float(startup_data.get("gross_margin", 0.60))          # default 60%
    burn_multiple         = float(startup_data.get("burn_multiple", 2.0))          # default 2x
    cac_payback_months    = float(startup_data.get("cac_payback_months", 18.0))    # default 18 months
    revenue_concentration = float(startup_data.get("revenue_concentration", 0.30)) # default 30%

    # Derived features — must match training script exactly
    log_monthly_burn      = np.log1p(monthly_burn)
    burn_to_runway_ratio  = monthly_burn / (runway_months + 1e-6)
    capital_efficiency    = gross_margin / (burn_multiple + 1e-6)
    cash_stress           = burn_multiple / (runway_months + 1e-6)

    return pd.DataFrame([[
        log_monthly_burn,
        runway_months,
        burn_volatility,
        mrr_growth_rate,
        gross_margin,
        burn_multiple,
        cac_payback_months,
        revenue_concentration,
        stage_encoded,
        burn_to_runway_ratio,
        capital_efficiency,
        cash_stress,
    ]], columns=[
        "log_monthly_burn",
        "runway_months",
        "burn_volatility",
        "mrr_growth_rate",
        "gross_margin",
        "burn_multiple",
        "cac_payback_months",
        "revenue_concentration",
        "stage_encoded",
        "burn_to_runway_ratio",
        "capital_efficiency",
        "cash_stress",
    ])


def _build_org_features(startup_data: dict, stage_encoded: int) -> pd.DataFrame:
    """
    Computes all 12 org features expected by the new org model.
    Mirrors the feature engineering done in ml/training/org.py.
    """
    attrition_risk        = float(startup_data["attrition_risk"])
    execution_velocity    = float(startup_data["execution_velocity"])
    pipeline_velocity     = float(startup_data["pipeline_velocity"])
    team_size             = int(startup_data.get("team_size", 20))
    leadership_tenure     = float(startup_data.get("leadership_tenure", 18.0))     # months
    hiring_rate           = float(startup_data.get("hiring_rate", 0.05))
    culture_score         = float(startup_data.get("culture_score", 0.70))
    key_person_dependency = float(startup_data.get("key_person_dependency", 0.30))

    # Derived features — must match training script exactly
    dysfunction_index  = attrition_risk * (1 - execution_velocity) * (1 - culture_score)
    team_effectiveness = execution_velocity * culture_score * (1 - attrition_risk)
    velocity_gap       = abs(pipeline_velocity - execution_velocity)

    return pd.DataFrame([[
        attrition_risk,
        execution_velocity,
        pipeline_velocity,
        team_size,
        leadership_tenure,
        hiring_rate,
        culture_score,
        key_person_dependency,
        stage_encoded,
        dysfunction_index,
        team_effectiveness,
        velocity_gap,
    ]], columns=[
        "attrition_risk",
        "execution_velocity",
        "pipeline_velocity",
        "team_size",
        "leadership_tenure",
        "hiring_rate",
        "culture_score",
        "key_person_dependency",
        "stage_encoded",
        "dysfunction_index",
        "team_effectiveness",
        "velocity_gap",
    ])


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

    # ---------- Organizational Agent (12 features + threshold) ----------
    X_org = _build_org_features(startup_data, stage_encoded)
    X_org_scaled = org_scaler.transform(X_org)
    org_prob = org_model.predict_proba(X_org_scaled)[0][1]
    organizational_risk = float(org_prob)  # raw probability for ensemble scoring

    # ---------- Churn Agent ----------
    X_churn = pd.DataFrame([[
        startup_data["pipeline_velocity"],
        startup_data["deal_aging_score"],
        startup_data["execution_velocity"],
        stage_encoded
    ]], columns=["pipeline_velocity", "deal_aging_score", "execution_velocity", "stage_encoded"])

    # NOTE: Add churn_scaler.transform(X_churn) here once you retrain your churn model
    churn_risk = churn_model.predict_proba(X_churn)[0][1]

    # ---------- Financial Agent (12 features + threshold) ----------
    X_financial = _build_financial_features(startup_data, stage_encoded)
    X_fin_scaled = financial_scaler.transform(X_financial)
    fin_prob = financial_model.predict_proba(X_fin_scaled)[0][1]
    financial_risk = float(fin_prob)  # raw probability for ensemble scoring

    # ---------- Final Assembly ----------
    risk_breakdown = {
        "behavioral":     float(behavioral_risk),
        "organizational": organizational_risk,
        "churn":          float(churn_risk),
        "financial":      financial_risk,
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
        "risk_breakdown":  risk_breakdown
    }