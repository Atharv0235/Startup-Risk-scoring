from apscheduler.schedulers.background import BackgroundScheduler
from sqlalchemy.orm import Session
from datetime import datetime

from db.database import SessionLocal
from db.models import Startup, RiskSnapshot
from integrations.github_client import get_execution_velocity
from integrations.stripe_client import get_financial_metrics
from integrations.slack_client import get_behavioral_metrics
from ml.engine import run_redthread, interpret_risk

def daily_risk_sweep():
    """
    This function runs continuously in the background. It sweeps all registered startups,
    uses their stored API tokens to pull fresh live data, runs the ML engine, and saves 
    a new data point (RiskSnapshot) to their graph.
    """
    print(f"[{datetime.now()}] [CRON] Starting daily background Risk Sweep...")
    db: Session = SessionLocal()
    
    try:
        startups = db.query(Startup).all()
        for startup in startups:
            # Skip manual startups without API keys
            if not any([startup.github_token, startup.stripe_secret_key, startup.slack_token]):
                continue
                
            print(f"[{datetime.now()}] [CRON] Sweeping integrations for {startup.name}...")

            # 1. Start with defaults
            payload = {
                "startup_id": startup.id,
                "stage": startup.stage,
                "burnout_score": 0.5,
                "stability_score": 0.5,
                "attrition_risk": 0.5,
                "pipeline_velocity": 0.5,
                "deal_aging_score": 0.5,
                "burn_volatility": 0.1,
                "execution_velocity": 0.5,
                "monthly_burn": 10000.0,
                "mrr_growth_rate": 0.0,
                "runway_months": 12.0
            }

            # 2. Fetch Live GitHub Data
            if startup.github_token and startup.github_repo:
                if startup.github_token == "demo":
                    payload["execution_velocity"] = 0.55
                else:
                    try:
                        owner, repo = startup.github_repo.split("/")
                        payload["execution_velocity"] = get_execution_velocity(startup.github_token, owner, repo)
                    except ValueError:
                        pass

            # 3. Fetch Live Stripe Data
            if startup.stripe_secret_key:
                if "demo" in startup.stripe_secret_key:
                    payload["monthly_burn"] = 35000
                else:
                    financials = get_financial_metrics(startup.stripe_secret_key)
                    if financials:
                        payload["monthly_burn"] = financials["monthly_burn"]

            # 4. Fetch Live Slack Data
            if startup.slack_token:
                slack_data = get_behavioral_metrics(startup.slack_token)
                payload["burnout_score"] = slack_data["burnout_score"]
                payload["stability_score"] = slack_data["stability_score"]

            # 5. Run RedThread ML Engine
            result = run_redthread(payload)

            # 6. Generate AI Risk Text
            # We use interpret_risk to trigger OpenAI if they provided a key, but for background charting we don't strictly need text until they look at the dashboard. 
            # We run it anyway just for completeness or if alerts need it.
            drivers, explanation, recommendations = interpret_risk(result["risk_breakdown"], startup.openai_api_key, payload)

            # 7. Commit new snapshot
            new_snapshot = RiskSnapshot(
                startup_id=startup.id,
                total_score=result["redthread_score"],
                behavioral_score=result["risk_breakdown"]["behavioral"],
                organizational_score=result["risk_breakdown"]["organizational"],
                churn_score=result["risk_breakdown"]["churn"],
                financial_score=result["risk_breakdown"]["financial"]
            )
            db.add(new_snapshot)
        
        db.commit()
        print(f"[{datetime.now()}] [CRON] Daily Risk Sweep completed successfully.")
        
    except Exception as e:
        print(f"[{datetime.now()}] [CRON] CRITICAL ERROR IN SWEEP: {e}")
    finally:
        db.close()

# Create scheduler instance
scheduler = BackgroundScheduler()
# Run it every 24 hours (we use minutes=1 for fast demonstration testing if needed, but normally hours=24)
scheduler.add_job(daily_risk_sweep, 'interval', minutes=1440) # Every 24 hours
