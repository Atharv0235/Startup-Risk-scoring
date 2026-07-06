from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Enum
from sqlalchemy.orm import relationship
from datetime import datetime
import enum
from db.database import Base

class UserRole(str, enum.Enum):
    FOUNDER = "founder"
    INVESTOR = "investor"

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    role = Column(Enum(UserRole), default=UserRole.FOUNDER)
    
    # Relationships
    startups = relationship("Startup", back_populates="owner")

class Startup(Base):
    __tablename__ = "startups"

    id = Column(String, primary_key=True, index=True) # e.g., "alpha_ai"
    name = Column(String, nullable=False)
    stage = Column(String, nullable=False) # Seed, Series A, etc.
    owner_id = Column(Integer, ForeignKey("users.id"))

    # Integration Tokens
    github_token = Column(String, nullable=True)
    github_repo = Column(String, nullable=True)
    stripe_secret_key = Column(String, nullable=True)
    slack_token = Column(String, nullable=True)
    openai_api_key = Column(String, nullable=True)

    # Relationships
    owner = relationship("User", back_populates="startups")
    risk_history = relationship("RiskSnapshot", back_populates="startup", cascade="all, delete-orphan")

class RiskSnapshot(Base):
    __tablename__ = "risk_snapshots"

    id = Column(Integer, primary_key=True, index=True)
    startup_id = Column(String, ForeignKey("startups.id"))
    timestamp = Column(DateTime, default=datetime.utcnow)
    
    # Scores
    total_score = Column(Float, nullable=False)
    behavioral_score = Column(Float, nullable=False)
    organizational_score = Column(Float, nullable=False)
    churn_score = Column(Float, nullable=False)
    financial_score = Column(Float, nullable=False)

    # Relationships
    startup = relationship("Startup", back_populates="risk_history")