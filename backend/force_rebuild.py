import sys
import os
sys.path.append(os.getcwd())
from app.services.docker_service import rebuild_traefik_config

if __name__ == "__main__":
    print("Rebuilding Traefik config...")
    rebuild_traefik_config()
    print("Done.")
