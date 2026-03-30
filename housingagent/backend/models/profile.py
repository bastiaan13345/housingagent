from datetime import datetime
from sqlalchemy import Column, String, Integer, Boolean, DateTime, Text
from backend.database import Base


class UserProfile(Base):
    __tablename__ = "user_profile"

    id = Column(Integer, primary_key=True, default=1)
    full_name = Column(String, default="")
    age = Column(Integer, nullable=True)
    occupation = Column(String, default="")
    employer = Column(String, default="")
    monthly_income = Column(Integer, nullable=True)
    current_situation = Column(String, default="")
    reason_for_moving = Column(String, default="")
    has_pets = Column(Boolean, default=False)
    pet_description = Column(String, default="")
    is_smoker = Column(Boolean, default=False)
    num_occupants = Column(Integer, default=1)
    preferred_move_in = Column(String, default="")
    additional_notes = Column(Text, default="")

    # SMTP settings
    smtp_host = Column(String, default="")
    smtp_port = Column(Integer, default=587)
    smtp_user = Column(String, default="")
    smtp_password = Column(String, default="")  # encrypted
    smtp_from = Column(String, default="")

    # Telegram
    telegram_bot_token = Column(String, default="")  # encrypted
    telegram_chat_id = Column(String, default="")

    # AI
    ai_provider = Column(String, default="openai")  # openai, ollama, anthropic, google, azure, custom
    openai_api_key = Column(String, default="")  # encrypted
    ollama_url = Column(String, default="http://localhost:11434")
    ollama_model = Column(String, default="llama3")
    anthropic_api_key = Column(String, default="")  # encrypted
    google_api_key = Column(String, default="")  # encrypted
    azure_openai_endpoint = Column(String, default="")
    azure_openai_key = Column(String, default="")  # encrypted
    custom_provider_url = Column(String, default="")
    custom_provider_key = Column(String, default="")  # encrypted
    custom_provider_name = Column(String, default="")

    # Preferences
    language_pref = Column(String, default="en")
    tone_pref = Column(String, default="friendly")

    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
