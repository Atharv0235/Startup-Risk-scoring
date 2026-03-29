# ---------- STAGE WEIGHTS ----------
WEIGHTS = {
    "Seed": {
        "behavioral": 0.35,
        "organizational": 0.30,
        "churn": 0.20,
        "financial": 0.15
    },
    "Series A": {
        "behavioral": 0.25,
        "organizational": 0.25,
        "churn": 0.25,
        "financial": 0.25
    },
    "Series B": {
        "behavioral": 0.15,
        "organizational": 0.20,
        "churn": 0.30,
        "financial": 0.35
    }
}

def compute_redthread_score(
    stage,
    behavioral_risk,
    organizational_risk,
    churn_risk,
    financial_risk
):
    """
    Inputs: risk probabilities from each agent (0–1)
    Output: final RedThread risk score (0–100)
    """
    # SAFE LOOKUP: Prevents server crashes if an unknown stage is passed
    weights = WEIGHTS.get(stage, WEIGHTS["Seed"])

    score = (
        behavioral_risk * weights["behavioral"] +
        organizational_risk * weights["organizational"] +
        churn_risk * weights["churn"] +
        financial_risk * weights["financial"]
    )

    return round(score * 100, 2)