from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import desc

from db.database import get_db
from db.models import Startup, RiskSnapshot, User, UserRole
from api.dependencies import get_current_user, get_current_investor

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])

@router.get("/portfolio")
def get_portfolio(
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_user) # Any logged-in user can hit this
):
    """
    Returns the latest risk snapshot for startups.
    Founders only see their own. Investors see everything.
    """
    if current_user.role == UserRole.FOUNDER:
        startups = db.query(Startup).filter(Startup.owner_id == current_user.id).all()
    else:
        # If it's an investor, grab all startups (in a V3, you'd filter this by an 'investor_portfolio' table)
        startups = db.query(Startup).all()

    portfolio_data = []

    for startup in startups:
        # Grab the single most recent risk snapshot for this startup
        latest_snapshot = db.query(RiskSnapshot)\
            .filter(RiskSnapshot.startup_id == startup.id)\
            .order_by(desc(RiskSnapshot.timestamp))\
            .first()

        if latest_snapshot:
            portfolio_data.append({
                "startup_id": startup.id,
                "name": startup.name,
                "stage": startup.stage,
                "score": round(latest_snapshot.total_score, 2),
                "behavioral": round(latest_snapshot.behavioral_score, 2),
                "organizational": round(latest_snapshot.organizational_score, 2),
                "churn": round(latest_snapshot.churn_score, 2),
                "financial": round(latest_snapshot.financial_score, 2)
            })

    return {
        "portfolio_size": len(portfolio_data),
        "startups": portfolio_data
    }

@router.get("/startup/{startup_id}/timeline")
def get_startup_timeline(
    startup_id: str, 
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_user)
):
    """
    Returns the historical risk scores for the chart.js graph.
    """
    startup = db.query(Startup).filter(Startup.id == startup_id).first()
    
    if not startup:
        raise HTTPException(status_code=404, detail="Startup not found")

    # Security check: If you are a founder, do you own this?
    if current_user.role == UserRole.FOUNDER and startup.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="You do not have access to this startup's data.")

    # Grab the history, oldest to newest
    history = db.query(RiskSnapshot)\
        .filter(RiskSnapshot.startup_id == startup_id)\
        .order_by(RiskSnapshot.timestamp.asc())\
        .all()

    points = [
        {"timestamp": snap.timestamp.isoformat(), "score": round(snap.total_score, 2)}
        for snap in history
    ]

    return {
        "startup_id": startup_id,
        "points": points
    }

@router.get("/leaderboard")
def get_leaderboard(
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_investor) # STRICT BOUNCER: Investors ONLY
):
    """
    Ranks startups by risk. Founders are strictly blocked from seeing this.
    """
    startups = db.query(Startup).all()
    leaderboard_data = []

    for startup in startups:
        latest = db.query(RiskSnapshot)\
            .filter(RiskSnapshot.startup_id == startup.id)\
            .order_by(desc(RiskSnapshot.timestamp))\
            .first()

        if latest:
            score = round(latest.total_score, 2)
            
            # Replicating your old status logic
            if score > 80:
                status = "Critical"
            elif score > 60:
                status = "High"
            elif score > 40:
                status = "Moderate"
            else:
                status = "Low"

            leaderboard_data.append({
                "startup_id": startup.id,
                "name": startup.name,
                "score": score,
                "status": status
            })

    # Sort descending (highest risk first)
    leaderboard_data.sort(key=lambda x: x["score"], reverse=True)

    # Add the rank numbers
    for index, item in enumerate(leaderboard_data):
        item["rank"] = index + 1

    return {"leaderboard": leaderboard_data}