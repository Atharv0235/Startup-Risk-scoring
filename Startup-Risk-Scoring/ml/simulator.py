import random
import time

from models.pipeline_utils import run_redthread


startup_templates = [

    {
        "startup_id": "alpha_ai",
        "stage": "Seed",
        "burnout_score": 0.5,
        "stability_score": 0.7,
        "execution_velocity": 0.8,
        "attrition_risk": 0.3,
        "pipeline_velocity": 0.7,
        "deal_aging_score": 0.4,
        "monthly_burn": 50000,
        "runway_months": 12,
        "burn_volatility": 0.3,
        "mrr_growth_rate": 0.2
    },

    {
        "startup_id": "fintech_x",
        "stage": "Series A",
        "burnout_score": 0.6,
        "stability_score": 0.6,
        "execution_velocity": 0.7,
        "attrition_risk": 0.4,
        "pipeline_velocity": 0.6,
        "deal_aging_score": 0.5,
        "monthly_burn": 90000,
        "runway_months": 8,
        "burn_volatility": 0.5,
        "mrr_growth_rate": 0.15
    }

]

def drift(value, step=0.05):

    change = random.uniform(-step, step)

    new_value = value + change

    return max(0, min(1, new_value))

def simulate_step(startup):

    startup["burnout_score"] = drift(startup["burnout_score"])
    startup["stability_score"] = drift(startup["stability_score"])
    startup["execution_velocity"] = drift(startup["execution_velocity"])
    startup["attrition_risk"] = drift(startup["attrition_risk"])
    startup["pipeline_velocity"] = drift(startup["pipeline_velocity"])
    startup["deal_aging_score"] = drift(startup["deal_aging_score"])

    startup["runway_months"] -= random.uniform(0, 0.2)

    return startup

def run_simulation():

    print("Starting RedThread simulation...")

    while True:

        for startup in startup_templates:

            simulate_step(startup)

            result = run_redthread(startup)

            print(
                startup["startup_id"],
                "score:",
                result["redthread_score"]
            )

        time.sleep(10)        