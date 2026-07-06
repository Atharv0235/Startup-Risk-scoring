from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import jwt, JWTError
from sqlalchemy.orm import Session

from core.config import settings
from db.database import get_db
from db.models import User, UserRole

# This tells FastAPI where the frontend should send the login request to get a token.
# It matches the @router.post("/login") route we created in auth.py
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")

def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    """
    The main bouncer. Intercepts the request, decodes the JWT token, and fetches the user from the database.
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials or token expired",
        headers={"WWW-Authenticate": "Bearer"},
    )
    
    try:
        # Decode the token using your secret key
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        user_id: str = payload.get("sub")
        
        if user_id is None:
            raise credentials_exception
            
    except JWTError:
        raise credentials_exception
        
    # Look up the actual user in the database
    user = db.query(User).filter(User.id == int(user_id)).first()
    
    if user is None:
        raise credentials_exception
        
    return user

# --- Role-Based Access Control (RBAC) ---

def get_current_founder(current_user: User = Depends(get_current_user)):
    """
    A stricter bouncer. Only lets Founders through. 
    Use this for endpoints like submitting startup metrics.
    """
    if current_user.role != UserRole.FOUNDER:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Operation not permitted. Founder access required."
        )
    return current_user

def get_current_investor(current_user: User = Depends(get_current_user)):
    """
    A stricter bouncer. Only lets Investors through.
    Use this for endpoints like viewing the portfolio leaderboard.
    """
    if current_user.role != UserRole.INVESTOR:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Operation not permitted. Investor access required."
        )
    return current_user