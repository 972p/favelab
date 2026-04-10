from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.sql import func
from datetime import datetime
from ..database import get_db
from ..models import User, LabSession, RoleEnum
from ..utils.auth import get_current_user, require_role
from ..services.docker_service import client as docker_client

router = APIRouter(prefix="/api/stats", tags=["Statistiques & Dashboard"])

def calculate_cpu_percent(stats):
    if not stats or "cpu_stats" not in stats or "precpu_stats" not in stats:
        return 0.0
    
    cpu_stats = stats["cpu_stats"]
    precpu_stats = stats["precpu_stats"]
    
    # Check if we have the necessary data
    if "system_cpu_usage" not in cpu_stats or "system_cpu_usage" not in precpu_stats:
        return 0.0

    cpu_delta = float(cpu_stats["cpu_usage"]["total_usage"]) - \
                float(precpu_stats["cpu_usage"]["total_usage"])
    system_delta = float(cpu_stats["system_cpu_usage"]) - \
                   float(precpu_stats["system_cpu_usage"])
    
    # Get number of CPUs
    cpus = cpu_stats.get("online_cpus", 1)
    
    if system_delta > 0.0 and cpu_delta > 0.0:
        return (cpu_delta / system_delta) * cpus * 100.0
    return 0.0

@router.get("/me")
def get_user_stats(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Retourne les statistiques personnelles de l'utilisateur (Dashboard) avec calcul du temps réel"""
    sessions = db.query(LabSession).filter(LabSession.user_id == current_user.id).all()
    
    total_minutes = 0
    tools_used = 0
    for session in sessions:
        tools_used += session.tools_used
        if session.ended_at:
            delta = session.ended_at - session.started_at
            total_minutes += int(delta.total_seconds() / 60)
        else:
            # Session en cours : on calcule depuis start jusqu'à maintenant (en UTC)
            delta = datetime.utcnow() - session.started_at.replace(tzinfo=None)
            total_minutes += int(delta.total_seconds() / 60)
            
    progression = min(100, int((total_minutes / 300) * 100))
    
    return {
        "temps_passe_minutes": total_minutes,
        "nombre_outils_utilises": tools_used,
        "progression_pourcentage": progression,
        "sessions_totales": len(sessions)
    }

@router.get("/container")
def get_container_metrics(current_user: User = Depends(get_current_user)):
    """Récupère les métriques CPU/RAM réelles du conteneur via Docker"""
    if not docker_client:
        return {"cpu": 0, "ram": 0}
        
    container_name = f"kali_user_{current_user.id}"
    try:
        container = docker_client.containers.get(container_name)
        if container.status != "running":
            return {"cpu": 0, "ram": 0, "online": False}
            
        # Récupération d'un snapshot des stats
        stats = container.stats(stream=False)
        
        cpu_p = calculate_cpu_percent(stats)
        
        mem_usage = stats["memory_stats"].get("usage", 0)
        mem_limit = stats["memory_stats"].get("limit", 1)
        mem_p = (mem_usage / mem_limit) * 100.0
        
        return {
            "cpu": round(cpu_p, 1),
            "ram": round(mem_p, 1),
            "ram_usage_mb": round(mem_usage / (1024 * 1024), 1),
            "ram_limit_mb": round(mem_limit / (1024 * 1024), 1),
            "online": True
        }
    except Exception:
        return {"cpu": 0, "ram": 0, "online": False}

@router.get("/admin")
def get_admin_stats(db: Session = Depends(get_db), current_admin: User = Depends(require_role([RoleEnum.ADMIN]))):
    """
    Retourne les statistiques globales pour l'administrateur.
    Note: On utilise le rôle ENTERPRISE ici comme mock d'un rôle d'administration.
    """
    # 1. Revenus des abonnements
    # (Ex simple de calcul: Pro = 10$/mois, Entreprise = 50$/mois)
    users = db.query(User).all()
    monthly_revenue = sum([
        10 if u.role == RoleEnum.PRO else (50 if u.role == RoleEnum.ENTERPRISE else 0)
        for u in users
    ])
    
    # 2. Nombre d'instances actives (via Docker)
    active_instances = 0
    running_kali_ids = []
    if docker_client:
        try:
            # Filtre les conteneurs qui commencent par 'kali_user_'
            containers = docker_client.containers.list(filters={"name": "kali_user_"})
            active_instances = len(containers)
            running_kali_ids = [c.name for c in containers]
        except Exception:
            pass

    # 3. Simulateur de charge CPU
    # En vrai, on interrogerait le système hôte avec psutil ou les stats docker
    global_cpu_load = min(100, active_instances * 12) # ~12% par instance
    
    return {
        "instances_actives": active_instances,
        "conteneurs_running": running_kali_ids,
        "charge_cpu_pourcentage": f"{global_cpu_load}%",
        "utilisateurs_inscrits": len(users),
        "revenus_mensuels_estimes": f"{monthly_revenue} €"
    }

@router.get("/leaderboard")
def get_leaderboard(db: Session = Depends(get_db)):
    """Retourne la liste des utilisateurs avec leurs statistiques de lab"""
    users = db.query(User).all()
    leaderboard = []
    
    for u in users:
        sessions = db.query(LabSession).filter(LabSession.user_id == u.id).all()
        total_minutes = 0
        tools_used = 0
        for s in sessions:
            tools_used += s.tools_used
            if s.ended_at:
                delta = s.ended_at - s.started_at
                total_minutes += int(delta.total_seconds() / 60)
            else:
                delta = datetime.utcnow() - s.started_at.replace(tzinfo=None)
                total_minutes += int(delta.total_seconds() / 60)
        
        leaderboard.append({
            "id": u.id,
            "username": u.username or u.email.split('@')[0],
            "role": u.role,
            "total_minutes": total_minutes,
            "tools_used": tools_used,
            "sessions_count": len(sessions),
            "avatar": u.avatar
        })
    
    # Trier par minutes totales (descendant)
    leaderboard.sort(key=lambda x: x["total_minutes"], reverse=True)
    return leaderboard[:10] # Top 10
