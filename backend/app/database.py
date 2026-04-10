from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker
import os

# Dans un projet réel, utiliser les variables d'environnement
# DATABASE_URL = os.environ.get("DATABASE_URL", "postgresql://user:password@localhost:5432/FaveLab")
DATABASE_URL = "sqlite:///./FaveLab_dev.db" # SQLite utilisé ici pour faciliter vos tests locaux directs. A remplacer par l'URL PostgreSQL en prod.

engine = create_engine(
    DATABASE_URL, connect_args={"check_same_thread": False} if "sqlite" in DATABASE_URL else {}
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
