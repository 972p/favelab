import enum
from sqlalchemy import Column, Integer, String, Boolean, Enum, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from .database import Base

class RoleEnum(str, enum.Enum):
    FREE = "FREE"
    PRO = "PRO"
    ENTERPRISE = "ENTERPRISE"
    VIP = "VIP"
    ADMIN = "ADMIN"

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    username = Column(String, unique=True, index=True, nullable=True) # Pseudo affiché
    hashed_password = Column(String, nullable=False)
    avatar = Column(String, nullable=True) # URL vers l'image de profil
    badges = Column(String, nullable=True, default="") # liste CSV de badges débloqués
    role = Column(Enum(RoleEnum), default=RoleEnum.FREE)
    is_active = Column(Boolean, default=True)
    verification_token = Column(String, unique=True, index=True, nullable=True)
    two_factor_secret = Column(String, nullable=True) # Secret TOTP chiffré ou brut
    two_factor_enabled = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relation vers les sessions
    sessions = relationship("LabSession", back_populates="user")

class LabSession(Base):
    __tablename__ = "lab_sessions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    started_at = Column(DateTime(timezone=True), server_default=func.now())
    ended_at = Column(DateTime(timezone=True), nullable=True)
    tools_used = Column(Integer, default=0) # Simule le nombre d'outils lancés
    
    user = relationship("User", back_populates="sessions")
