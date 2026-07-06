from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from api.routers import startups
# Import our database setup
from db.database import engine
from db import models

# Import our routers
from api.routers import auth
# We will create these two next:
# from api.routers import scoring
# from api.routers import dashboard

# This command physically creates the Users, Startups, and RiskSnapshot tables 
# in your database if they do not exist yet.
models.Base.metadata.create_all(bind=engine)

from core.scheduler import scheduler

app = FastAPI(
    title="RedThread Risk Engine",
    description="AI-powered risk intelligence platform for startups",
    version="2.0.0"
)

@app.on_event("startup")
def startup_event():
    print("Initializing Background Monitoring Engine...")
    scheduler.start()

@app.on_event("shutdown")
def shutdown_event():
    print("Shutting down Background Monitoring Engine...")
    scheduler.shutdown()

# CORS configuration: Critical for allowing your frontend to talk to this API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict this to your actual frontend domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Registering the Routers ---
# This plugs the /signup and /login endpoints we just built into the main app
app.include_router(auth.router)

# Activate the scoring engine so founders can submit data
from api.routers import scoring
app.include_router(scoring.router)

# Activate the dashboard so investors can view data
from api.routers import dashboard
app.include_router(dashboard.router)

# Activate the startup registry
app.include_router(startups.router)

@app.get("/health", tags=["System"])
def health_check():
    """
    A simple endpoint to verify the server is running.
    """
    return {"status": "RedThread Engine is online and secure."}