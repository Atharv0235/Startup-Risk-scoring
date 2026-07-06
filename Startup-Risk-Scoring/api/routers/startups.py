from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from db.database import get_db
from db.models import Startup, User
from api.dependencies import get_current_founder
from pydantic import BaseModel

router = APIRouter(prefix="/startups", tags=["Startups"])

class StartupCreate(BaseModel):
    id: str # The unique slug, e.g., "zerodha"
    name: str
    stage: str

@router.post("/")
def create_startup(
    data: StartupCreate, 
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_founder)
):
    # Check if ID already exists
    existing = db.query(Startup).filter(Startup.id == data.id).first()
    if existing:
        raise HTTPException(status_code=400, detail="Startup ID already taken")
    
    new_startup = Startup(
        id=data.id,
        name=data.name,
        stage=data.stage,
        owner_id=current_user.id
    )
    db.add(new_startup)
    db.commit()
    return {"message": f"Startup {data.name} registered successfully"}

@router.get("/mine")
def get_my_startup(
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_founder)
):
    startup = db.query(Startup).filter(Startup.owner_id == current_user.id).first()
    if not startup:
        return {"has_startup": False}
    
    return {
        "has_startup": True,
        "startup": {
            "id": startup.id,
            "name": startup.name,
            "stage": startup.stage,
            "github_repo": startup.github_repo or "",
            "github_token": startup.github_token or "",
            "stripe_secret_key": startup.stripe_secret_key or "",
            "slack_token": startup.slack_token or "",
            "openai_api_key": startup.openai_api_key or ""
        }
    }