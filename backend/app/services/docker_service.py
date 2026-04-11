import docker
import secrets
import string
import logging
import yaml
from docker.errors import DockerException
from pathlib import Path

TRAEFIK_CONFIG_DIR = Path("c:/Users/orizo/Documents/hol/traefik_config")
GLOBAL_ROUTES_FILE = TRAEFIK_CONFIG_DIR / "dynamic_routes.yml"

try:
    client = docker.from_env()
except DockerException as e:
    logging.warning(f"Impossible de se connecter au socket Docker : {e}")
    client = None

def generate_vnc_password(length=12):
    alphabet = string.ascii_letters + string.digits
    return ''.join(secrets.choice(alphabet) for _ in range(length))

def get_resource_limits(role: str):
    role_upper = role.upper()
    if role_upper in ("FREE", "GRATUIT"):
        return {"mem_limit": "1g", "nano_cpus": int(0.5 * 1e9)}
    elif role_upper == "PRO":
        return {"mem_limit": "2g", "nano_cpus": int(1 * 1e9)}
    else:  # VIP / ADMIN
        return {"mem_limit": "4g", "nano_cpus": int(2 * 1e9)}


def rebuild_traefik_config():
    """Reconstruit le fichier de routes Traefik global depuis les labels des conteneurs actifs."""
    if not client:
        return

    routers = {}
    services = {}

    try:
        # On cherche tous les conteneurs de lab
        containers = client.containers.list(filters={"name": "kali_user_"})
        for c in containers:
            name = c.name
            hostname = c.labels.get("FaveLab.hostname")
            if not hostname:
                continue
            
            routers[name] = {
                "rule": f"Host(`{hostname}`)",
                "service": name
            }
            services[name] = {
                "loadBalancer": {
                    "servers": [{"url": f"https://{name}:6901"}]
                }
            }
        
        # Ajout des routes système pour assurer que favelab-traefik peut tout gérer
        routers["frontend"] = {
            "rule": "Host(`lab.favelas.eu`) || Host(`localhost`) || Host(`127.0.0.1`)",
            "service": "frontend"
        }
        services["frontend"] = {
            "loadBalancer": {
                "servers": [{"url": "http://host.docker.internal:3000"}]
            }
        }
        
        routers["backend"] = {
            "rule": "Host(`api-lab.favelas.eu`) || Host(`api.kalilab.localhost`)",
            "service": "backend"
        }
        services["backend"] = {
            "loadBalancer": {
                "servers": [{"url": "http://host.docker.internal:8000"}]
            }
        }
        
        config = {
            "http": {
                "routers": routers,
                "services": services
            }
        }
        
        # Écriture propre en YAML (style bloc pour éviter les erreurs de parsing)
        with open(GLOBAL_ROUTES_FILE, "w") as f:
            yaml.dump(config, f, default_flow_style=False)
            
        logging.info(f"Traefik dynamic_routes.yml rebuilt with {len(routers)} route(s).")
    except Exception as e:
        logging.error(f"rebuild_traefik_config error: {e}")

def start_kali_instance(user_id: int, username: str, role: str):
    if not client:
        raise Exception("Le service Docker n'est pas disponible.")

    container_name = f"kali_user_{user_id}"
    hostname = f"{username}-kali.favelas.eu"

    # Vérifie si déjà lancé
    try:
        existing = client.containers.get(container_name)
        if existing.status == "running":
            v_pwd = existing.labels.get("FaveLab.vnc_password")
            return {
                "status": "already_running",
                "container_id": existing.id,
                "vnc_password": v_pwd,
                "vnc_url": f"https://{hostname}/vnc.html"
            }
    except docker.errors.NotFound:
        pass

    vnc_password = generate_vnc_password()
    limits = get_resource_limits(role)
    host_port = 7000 + user_id

    labels = {
        "FaveLab.vnc_password": vnc_password,
        "FaveLab.username": username,
        "FaveLab.hostname": hostname,
        "traefik.enable": "true",
        f"traefik.http.routers.kali_user_{user_id}.rule": f"Host(`{hostname}`)",
        f"traefik.http.routers.kali_user_{user_id}.entrypoints": "web",
        f"traefik.http.services.kali_user_{user_id}.loadbalancer.server.port": "6901",
        f"traefik.http.services.kali_user_{user_id}.loadbalancer.server.scheme": "https"
    }

    try:
        container = client.containers.run(
            "kasmweb/kali-rolling-desktop:1.15.0",
            name=container_name,
            detach=True,
            environment={
                "VNC_PW": vnc_password,
                "VNC_USER": "kasm_user"
            },
            network="kalilab-network",
            shm_size="512m",
            labels=labels,
            **limits
        )

        # Reconstruction du fichier de routes
        rebuild_traefik_config()


        return {
            "status": "success",
            "container_id": container.id,
            "vnc_url": f"https://{hostname}/vnc.html",
            "vnc_password": vnc_password,
            "host_port": host_port,
        }
    except Exception as e:
        logging.error(f"Docker Run Error: {e}")
        raise Exception("Erreur lors du lancement du conteneur Docker")

def stop_kali_instance(user_id: int):
    if not client:
        return False
    try:
        container_name = f"kali_user_{user_id}"
        container = client.containers.get(container_name)
        container.stop(timeout=10)
        container.remove(force=True)
        rebuild_traefik_config()


        return True
    except docker.errors.NotFound:
        return False
    except Exception as e:
        logging.error(f"Stop Instance Error: {e}")
        return False
