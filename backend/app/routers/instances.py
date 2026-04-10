from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from ..database import get_db
from ..utils.auth import get_current_user
from ..models import User, LabSession
from ..services.docker_service import start_kali_instance, stop_kali_instance
import logging
from datetime import datetime

router = APIRouter(prefix="/api/instances", tags=["Orchestration des Instances"])

@router.post("/start")
def start_instance(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Lance une machine Kali sur-mesure pour l'utilisateur connecté"""
    username_safe = current_user.email.split('@')[0].replace(".", "-").replace("_", "-")
    
    try:
        result = start_kali_instance(
            user_id=current_user.id,
            username=username_safe,
            role=current_user.role.value
        )
        
        # Enregistrement de la session dans la DB si l'instance vient de démarrer
        if result.get("status") == "success":
            new_session = LabSession(user_id=current_user.id)
            db.add(new_session)
            db.commit()
            
        return result
    except Exception as e:
        logging.error(f"Orchestration failure: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, 
            detail=str(e)
        )

@router.post("/stop")
def stop_instance(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Stoppe et détruit les ressources allouées à sa machine"""
    success = stop_kali_instance(current_user.id)
    
    if success:
        # Fermeture de la session active dans la DB
        active_session = db.query(LabSession).filter(
            LabSession.user_id == current_user.id,
            LabSession.ended_at == None
        ).first()
        
        if active_session:
            active_session.ended_at = datetime.utcnow()
            db.commit()
            
        return {"message": "Désallocation réussie, instance détruite."}
    else:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, 
            detail="Aucune machine en cours d'exécution pour cet utilisateur."
        )
