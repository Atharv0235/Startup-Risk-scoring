from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from sqlalchemy.orm import Session
from pydantic import BaseModel, Field
from typing import Optional

from db.database import get_db
from db.models import User, Startup, RiskSnapshot
from api.dependencies import get_current_founder
from core.config import settings

# Import the ML pipeline
from ml.engine import run_redthread, interpret_risk
from ml.trends import analyze_trend
from ml.alert_formatter import format_alert_message
from services.email_service import send_email_alert
from services.slack_service import send_slack_alert

# Import the new automation integrations
from integrations.stripe_client import get_financial_metrics
from integrations.github_client import get_execution_velocity

router = APIRouter(prefix="/scoring", tags=["Scoring"])

from integrations.slack_client import get_behavioral_metrics

class StartupInput(BaseModel):
    startup_id: str
    stage: str
    
    # --- AUTOMATION KEYS (New!) ---
    stripe_secret_key: Optional[str] = None
    github_token: Optional[str] = None
    github_repo: Optional[str] = None # format: "owner/repo"
    slack_token: Optional[str] = None
    openai_api_key: Optional[str] = None

    # --- AUTO-POPULATED FIELDS WITH DEFAULT NEUTRAL FALLBACKS ---
    burnout_score: float = Field(default=0.5, ge=0, le=1)
    stability_score: float = Field(default=0.5, ge=0, le=1)
    attrition_risk: float = Field(default=0.5, ge=0, le=1)
    pipeline_velocity: float = Field(default=0.5, ge=0, le=1)
    deal_aging_score: float = Field(default=0.5, ge=0, le=1)
    burn_volatility: float = Field(default=0.1)
    execution_velocity: float = Field(default=0.5, ge=0, le=1)
    monthly_burn: float = Field(default=10000.0, ge=0)
    mrr_growth_rate: float = Field(default=0.0)
    runway_months: float = Field(default=12.0)

from services.email_service import send_email_alert

# (Keep your trigger_alerts_background function exactly as it was)
def trigger_alerts_background(startup_name: str, score: float, alerts: list, trend_info: dict, owner_email: str):
    print(f"[ALERTS] Processing alerts for {startup_name}...")
    if score > 80:
        print(f"[ALERTS] CRITICAL RISK DETECTED. Sending email to {owner_email}...")
        try:
            # Here we pull credentials directly from settings/env in a real system:
            send_email_alert(
                to_email=owner_email,
                subject=f"CRITICAL RISK ALERT: {startup_name} Risk Score {score}/100",
                body=f"Your startup {startup_name} has hit a critical risk score of {score}. \n\nTop AI Recommendations:\n" + "\n".join(alerts),
                from_email="redthread.ai@gmail.com",
                app_password="demo_password"
            )
        except Exception as e:
            print(f"[ALERTS] Failed to send email: {e}")

@router.post("/")
def score_startup(
    data: StartupInput, 
    background_tasks: BackgroundTasks, 
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_founder)
):
    startup = db.query(Startup).filter(Startup.id == data.startup_id).first()
    
    if not startup:
        raise HTTPException(status_code=404, detail="Startup not found in database.")
    if startup.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Permission denied.")

    # Save Integration Tokens to Database for the Background Scheduler
    if data.github_token: startup.github_token = data.github_token
    if data.github_repo: startup.github_repo = data.github_repo
    if data.stripe_secret_key: startup.stripe_secret_key = data.stripe_secret_key
    if data.slack_token: startup.slack_token = data.slack_token
    if data.openai_api_key: startup.openai_api_key = data.openai_api_key
    db.commit()

    # Convert Pydantic model to a mutable dictionary
    payload = data.model_dump()

    # --- 1. AUTOMATE GITHUB DATA ---
    if data.github_token and data.github_repo:
        if data.github_token == "demo":
            payload["execution_velocity"] = 0.55
        else:
            try:
                owner, repo = data.github_repo.split("/")
                auto_velocity = get_execution_velocity(data.github_token, owner, repo)
                payload["execution_velocity"] = auto_velocity
            except ValueError:
                raise HTTPException(status_code=400, detail="Invalid GitHub repo format. Use 'owner/repo'.")

    # --- 2. AUTOMATE STRIPE DATA ---
    if data.stripe_secret_key:
        if "demo" in data.stripe_secret_key:
            payload["monthly_burn"] = 35000
        else:
            financials = get_financial_metrics(data.stripe_secret_key)
            if financials:
                payload["monthly_burn"] = financials["monthly_burn"]

    # --- 3. AUTOMATE SLACK DATA ---
    if data.slack_token:
        slack_data = get_behavioral_metrics(data.slack_token)
        payload["burnout_score"] = slack_data["burnout_score"]
        payload["stability_score"] = slack_data["stability_score"]

    # --- 4. RUN THE ML PIPELINE ---
    # We pass the newly updated payload (with the real Stripe/GitHub numbers) into your ML engine
    result = run_redthread(payload)

    # --- 4. SAVE TO DATABASE ---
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

    # --- 5. TRENDS & ALERTS ---
    recent_runs = db.query(RiskSnapshot).filter(RiskSnapshot.startup_id == startup.id)\
                    .order_by(RiskSnapshot.timestamp.desc()).limit(5).all()
    history_formatted = [(run.timestamp.isoformat(), run.total_score) for run in reversed(recent_runs)]
    
    trend_info = analyze_trend(history_formatted)
    drivers, explanation, recommendations = interpret_risk(result["risk_breakdown"], data.openai_api_key, payload)
    
    # Use recommendations as alerts for the email directly
    alerts = recommendations

    if alerts and result["redthread_score"] > 80:
        background_tasks.add_task(
            trigger_alerts_background, startup.name, result["redthread_score"], alerts, trend_info, current_user.email
        )

    return {
        "redthread_score": result["redthread_score"],
        "risk_breakdown": result["risk_breakdown"],
        "primary_drivers": drivers,
        "why_this_is_happening": explanation,
        "recommended_actions": recommendations,
        "trend": trend_info,
        "alerts": alerts,
        "automation_status": {
            "github_synced": bool(data.github_token),
            "stripe_synced": bool(data.stripe_secret_key)
        }
    }