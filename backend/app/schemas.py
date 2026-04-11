from pydantic import BaseModel, EmailStr, field_validator
import re
from typing import Optional
from datetime import datetime
from .models import RoleEnum

class UserBase(BaseModel):
    email: EmailStr
    username: Optional[str] = None
    avatar: Optional[str] = None
    badges: Optional[str] = None

class UserCreate(UserBase):
    password: str

    @field_validator('password')
    def password_complexity(cls, v):
        if len(v) < 8:
            raise ValueError('Le mot de passe doit faire au moins 8 caractères')
        if not re.search(r"[A-Z]", v):
            raise ValueError('Le mot de passe doit contenir au moins une majuscule')
        if not re.search(r"[0-9]", v):
            raise ValueError('Le mot de passe doit contenir au moins un chiffre')
        if not re.search(r"[!@#$%^&*(),.?\":{}|<>]", v):
            raise ValueError('Le mot de passe doit contenir au moins un caractère spécial')
        return v

class UserResponse(UserBase):
    id: int
    role: RoleEnum
    is_active: bool
    two_factor_enabled: bool
    created_at: datetime
    
    class Config:
        from_attributes = True

class TwoFactorVerify(BaseModel):
    code: str

class TwoFactorLogin(BaseModel):
    email: str
    password: str
    code: str

class UserUpdate(BaseModel):
    username: Optional[str] = None
    avatar: Optional[str] = None
    badges: Optional[str] = None
    current_password: Optional[str] = None
    new_password: Optional[str] = None

class Token(BaseModel):
    access_token: str
    token_type: str
