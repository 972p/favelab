from pydantic import BaseModel, EmailStr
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
