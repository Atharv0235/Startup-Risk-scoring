from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from pydantic import BaseModel, EmailStr

from db.database import get_db
from db.models import User, UserRole
from core.security import get_password_hash, verify_password, create_access_token

# This creates a router we will plug into main.py later
router = APIRouter(prefix="/auth", tags=["Authentication"])

# --- Pydantic Schemas for Input Validation ---
class UserCreate(BaseModel):
    email: EmailStr
    password: str
    role: UserRole = UserRole.FOUNDER

class Token(BaseModel):
    access_token: str
    token_type: str
    role: str

# --- Endpoints ---

@router.post("/signup", response_model=Token, status_code=status.HTTP_201_CREATED)
def signup(user_data: UserCreate, db: Session = Depends(get_db)):
    """
    Registers a new founder or investor and immediately logs them in.
    """
    # 1. Check if user already exists
    existing_user = db.query(User).filter(User.email == user_data.email).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # 2. Hash the password and save to the database
    hashed_password = get_password_hash(user_data.password)
    new_user = User(
        email=user_data.email,
        hashed_password=hashed_password,
        role=user_data.role
    )
    
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    # 3. Generate a token so they don't have to log in immediately after signing up
    access_token = create_access_token(subject=new_user.id)
    
    return {"access_token": access_token, "token_type": "bearer", "role": new_user.role}


@router.post("/login", response_model=Token)
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    """
    Verifies credentials and hands over the JWT VIP pass.
    """
    # Note: OAuth2PasswordRequestForm strictly uses 'username' and 'password' fields. 
    # We will map the 'username' field to our 'email' column.
    user = db.query(User).filter(User.email == form_data.username).first()
    
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
        
    # Hand them the token
    access_token = create_access_token(subject=user.id)
    
    return {"access_token": access_token, "token_type": "bearer", "role": user.role}