import os
from dotenv import load_dotenv

# Load environment variables from a .env file
load_dotenv()

class Settings:
    PROJECT_NAME: str = "RedThread Risk Engine"
    
    # Database
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./storage/redthread_prod.db")
    
    # Security (For the login system)
    SECRET_KEY: str = os.getenv("SECRET_KEY", "super-secret-key-change-this-in-production")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7 # 1 week token

    # Integrations
    SLACK_WEBHOOK_URL: str = os.getenv("SLACK_WEBHOOK_URL", "")
    EMAIL_PASSWORD: str = os.getenv("EMAIL_PASSWORD", "")
    EMAIL_SENDER: str = os.getenv("EMAIL_SENDER", "")

settings = Settings()