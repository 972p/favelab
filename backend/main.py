from fastapi import FastAPI
from dotenv import load_dotenv
import os

# Chargement des variables d'environnement
load_dotenv()

from app.database import engine, Base
from app.routers import users, instances, stats, labs, admin
from fastapi.middleware.cors import CORSMiddleware

# Création des tables dans la base de données (PostgreSQL/SQLite)
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="API FaveLab Platform", 
    description="Backend d'orchestration pour conteneurs Kali Linux",
    version="1.0.0"
)

# Configuration CORS pour autoriser le frontend (ex: localhost:3000 ou le domaine final)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000", 
        "http://127.0.0.1:3000", 
        "https://lab.favelas.eu",
        "http://lab.favelas.eu",
        "https://api-lab.favelas.eu",
        "http://api-lab.favelas.eu"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Inclusion des routes API (Étape 2 & 3)
app.include_router(users.router)
app.include_router(instances.router)
app.include_router(stats.router)
app.include_router(labs.router)
app.include_router(admin.router)

@app.get("/")
def read_root():
    return {
        "status": "online",
        "message": "Bienvenue sur l'API FaveLab. Allez sur /docs pour voir les routes disponibles."
    }
