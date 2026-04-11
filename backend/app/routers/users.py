from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
import pyotp
from sqlalchemy.orm import Session
from datetime import timedelta, datetime

from .. import models, schemas
from ..database import get_db
from ..utils.auth import (
    get_password_hash, 
    verify_password, 
    create_access_token, 
    get_current_user, 
    require_role, 
    ACCESS_TOKEN_EXPIRE_MINUTES
)
from ..utils.email import send_verification_email, generate_verification_token
import secrets

router = APIRouter(prefix="/api/auth", tags=["Gestion Utilisateurs & Auth"])

@router.post("/register", response_model=schemas.UserResponse, status_code=status.HTTP_201_CREATED)
async def register(user: schemas.UserCreate, db: Session = Depends(get_db)):
    # Vérifie si l'email existe déjà
    db_user = db.query(models.User).filter(models.User.email == user.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Cet email est déjà enregistré")
    
    # Hash le mot de passe
    hashed_password = get_password_hash(user.password)
    
    # Crée l'utilisateur
    new_user = models.User(
        email=user.email,
        hashed_password=hashed_password,
        avatar=user.avatar,
        is_active=True
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    return new_user

@router.get("/verify-email")
def verify_email(token: str, db: Session = Depends(get_db)):
    """Active un compte utilisateur via son token de vérification"""
    user = db.query(models.User).filter(models.User.verification_token == token).first()
    if not user:
        raise HTTPException(status_code=400, detail="Token de vérification invalide ou expiré")
    
    if user.is_active:
        return {"message": "Compte déjà actif"}
    
    user.is_active = True
    user.verification_token = None # Clear token after use
    db.commit()
    return {"message": "Votre compte a été activé avec succès. Vous pouvez maintenant vous connecter."}

@router.post("/login", response_model=schemas.Token)
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    # Authentifie l'utilisateur
    user = db.query(models.User).filter(models.User.email == form_data.username).first()
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Email ou mot de passe incorrect",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Votre compte n'est pas encore activé. Veuillez vérifier vos emails."
        )
    
    # Génère le Token
    if user.two_factor_enabled:
        return {
            "access_token": "2FA_REQUIRED", # Indicateur pour le frontend
            "token_type": "2fa_challenge"
        }

    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": str(user.id), "role": user.role}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

@router.get("/me", response_model=schemas.UserResponse)
def get_profile(current_user: models.User = Depends(get_current_user)):
    """ Récupère le profil public de l'utilisateur connecté via JWT """
    return current_user

@router.patch("/me", response_model=schemas.UserResponse)
def update_profile(
    update_data: schemas.UserUpdate,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """ Met à jour le profil de l'utilisateur connecté """
    # Changement de pseudo
    if update_data.username is not None:
        existing = db.query(models.User).filter(
            models.User.username == update_data.username,
            models.User.id != current_user.id
        ).first()
        if existing:
            raise HTTPException(status_code=400, detail="Ce pseudo est déjà utilisé")
        current_user.username = update_data.username

    # Changement d'avatar
    if update_data.avatar is not None:
        if ".gif" in update_data.avatar.lower():
            if current_user.role not in [models.RoleEnum.ADMIN, models.RoleEnum.VIP]:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN, 
                    detail="Seuls les Admins ou VIP peuvent utiliser un avatar GIF."
                )
        current_user.avatar = update_data.avatar

    # Mise à jour des badges
    if update_data.badges is not None:
        current_user.badges = update_data.badges

    # Changement de mot de passe
    if update_data.new_password:
        if not update_data.current_password:
            raise HTTPException(status_code=400, detail="Mot de passe actuel requis")
        if not verify_password(update_data.current_password, current_user.hashed_password):
            raise HTTPException(status_code=400, detail="Mot de passe actuel incorrect")
        current_user.hashed_password = get_password_hash(update_data.new_password)
    
    db.commit()
    db.refresh(current_user)
    return current_user

@router.post("/2fa/setup")
def setup_2fa(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Génère un secret TOTP et retourne le lien QR Code"""
    if current_user.two_factor_enabled:
        raise HTTPException(status_code=400, detail="L'A2F est déjà activée")
    
    # Génère un nouveau secret s'il n'existe pas
    if not current_user.two_factor_secret:
        current_user.two_factor_secret = pyotp.random_base32()
        db.commit()
    
    totp = pyotp.TOTP(current_user.two_factor_secret)
    provisioning_uri = totp.provisioning_uri(
        name=current_user.email, 
        issuer_name="FaveLab"
    )
    
    return {"secret": current_user.two_factor_secret, "uri": provisioning_uri}

@router.post("/2fa/enable")
def enable_2fa(data: schemas.TwoFactorVerify, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Active l'A2F après vérification d'un code valide"""
    if not current_user.two_factor_secret:
        raise HTTPException(status_code=400, detail="Veuillez d'abord générer un secret")
    
    totp = pyotp.TOTP(current_user.two_factor_secret)
    if not totp.verify(data.code):
        raise HTTPException(status_code=400, detail="Code A2F invalide")
    
    current_user.two_factor_enabled = True
    db.commit()
    return {"message": "A2F activée avec succès"}

@router.post("/2fa/disable")
def disable_2fa(data: schemas.TwoFactorVerify, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Désactive l'A2F après vérification"""
    totp = pyotp.TOTP(current_user.two_factor_secret)
    if not totp.verify(data.code):
        raise HTTPException(status_code=400, detail="Code A2F invalide")
    
    current_user.two_factor_enabled = False
    current_user.two_factor_secret = None
    db.commit()
    return {"message": "A2F désactivée"}

@router.post("/login-2fa", response_model=schemas.Token)
def login_2fa(data: schemas.TwoFactorLogin, db: Session = Depends(get_db)):
    """Etape 2 du login : Vérification du code TOTP"""
    user = db.query(models.User).filter(models.User.email == data.email).first()
    if not user or not verify_password(data.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Identifiants invalides")
    
    if not user.two_factor_enabled:
        raise HTTPException(status_code=400, detail="L'A2F n'est pas activée pour ce compte")
    
    totp = pyotp.TOTP(user.two_factor_secret)
    if not totp.verify(data.code):
        raise HTTPException(status_code=401, detail="Code A2F incorrect")
    
    # Génère le Token final
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": str(user.id), "role": user.role}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

@router.get("/profiles/{user_id}")
def get_public_profile(user_id: int, db: Session = Depends(get_db)):
    """Récupère les informations publiques d'un utilisateur"""
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Utilisateur introuvable")
    
    return {
        "id": user.id,
        "username": user.username or user.email.split('@')[0],
        "role": user.role,
        "avatar": user.avatar,
        "badges": user.badges,
        "created_at": user.created_at
    }

@router.get("/profiles/{user_id}/stats")
def get_public_stats(user_id: int, db: Session = Depends(get_db)):
    """Récupère les statistiques publiques d'un utilisateur"""
    sessions = db.query(models.LabSession).filter(models.LabSession.user_id == user_id).all()
    
    total_minutes = 0
    tools_used = 0
    for session in sessions:
        tools_used += session.tools_used
        if session.ended_at:
            delta = session.ended_at - session.started_at
            total_minutes += int(delta.total_seconds() / 60)
        else:
            delta = datetime.utcnow() - session.started_at.replace(tzinfo=None)
            total_minutes += int(delta.total_seconds() / 60)
            
    return {
        "temps_passe_minutes": total_minutes,
        "nombre_outils_utilises": tools_used,
        "sessions_totales": len(sessions)
    }
