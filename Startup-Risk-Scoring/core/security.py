from datetime import datetime, timedelta
from typing import Any, Union
from jose import jwt
from passlib.context import CryptContext
from core.config import settings

# Setup the password hasher using bcrypt
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """
    Checks if the password the user typed matches the scrambled version in the database.
    """
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password: str) -> str:
    """
    Scrambles the password so even if your database is hacked, the passwords are safe.
    """
    return pwd_context.hash(password)

def create_access_token(subject: Union[str, Any], expires_delta: timedelta = None) -> str:
    """
    Generates a temporary VIP pass (JWT) for the user to access their dashboard.
    """
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        # Default expiration is 1 week (from your config.py)
        expire = datetime.utcnow() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    
    # The 'sub' (subject) will hold the user's ID
    to_encode = {"exp": expire, "sub": str(subject)}
    
    # Sign the token using your secret key and the HS256 algorithm
    encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
    
    return encoded_jwt