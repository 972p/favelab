from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User, RoleEnum
from app.utils.auth import get_admin_user
from app.services.docker_service import client
import docker
import logging

router = APIRouter(prefix="/api/admin", tags=["Admin"])

@router.get("/users")
async def list_users(db: Session = Depends(get_db), current_admin: User = Depends(get_admin_user)):
    users = db.query(User).all()
    # Exclude hashed_password
    return [{
        "id": u.id,
        "email": u.email,
        "username": u.username,
        "role": u.role,
        "is_active": u.is_active,
        "created_at": u.created_at
    } for u in users]

@router.get("/containers")
async def list_containers(current_admin: User = Depends(get_admin_user)):
    try:
        containers = client.containers.list(all=True)
        # Filter for kali containers
        kali_containers = [c for c in containers if c.name.startswith("kali_user_")]
        
        return [{
            "id": c.short_id,
            "name": c.name,
            "status": c.status,
            "image": c.image.tags[0] if c.image.tags else "unknown",
            "created": c.attrs.get("Created")
        } for c in kali_containers]
    except Exception as e:
        logging.error(f"Admin Container List Error: {e}")
        raise HTTPException(status_code=500, detail="Erreur lors de la récupération des conteneurs")

@router.post("/containers/stop-all")
async def stop_all_containers(current_admin: User = Depends(get_admin_user)):
    try:
        containers = client.containers.list()
        kali_containers = [c for c in containers if c.name.startswith("kali_user_")]
        
        count = 0
        for c in kali_containers:
            c.stop()
            count += 1
            
        return {"success": True, "message": f"{count} conteneurs ont été arrêtés."}
    except Exception as e:
        logging.error(f"Admin Stop All Error: {e}")
        raise HTTPException(status_code=500, detail="Erreur lors de l'arrêt des conteneurs")

@router.delete("/users/{user_id}")
async def delete_user(user_id: int, db: Session = Depends(get_db), current_admin: User = Depends(get_admin_user)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Utilisateur introuvable")
    
    if user.role == RoleEnum.ADMIN:
        raise HTTPException(status_code=400, detail="Impossible de supprimer un administrateur")
        
    db.delete(user)
    db.commit()
    return {"success": True, "message": "Utilisateur supprimé avec succès"}

@router.patch("/users/{user_id}/role")
async def update_user_role(user_id: int, role_data: dict, db: Session = Depends(get_db), current_admin: User = Depends(get_admin_user)):
    """Permet à un admin de changer le rôle d'un utilisateur (ex: promouvoir admin)"""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Utilisateur introuvable")
    
    new_role_val = role_data.get("role")
    if not new_role_val:
        raise HTTPException(status_code=400, detail="Rôle manquant")
    
    # Résolution du membre de l'enum par sa valeur ou son nom
    target_role = None
    for r in RoleEnum:
        if r.value == new_role_val or r.name == new_role_val:
            target_role = r
            break
            
    if not target_role:
        raise HTTPException(status_code=400, detail="Rôle invalide")
        
    user.role = target_role
    db.commit()
    return {"success": True, "message": f"Rôle de {user.email} mis à jour vers {target_role.value}"}
