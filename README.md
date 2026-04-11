# FaveLab Platform 🚀

Bienvenue sur **FaveLab**, votre plateforme de pentesting à la demande. Ce projet permet de spawner dynamiquement et de manière sécurisée des conteneurs isolés **Kali Linux** accessibles directement depuis votre navigateur web, avec un routage sub-domaine dynamique et une infrastructure ultra-performante.

## ✨ Nouvelles Fonctionnalités & Améliorations

- 🛠️ **Routage Dynamique Étendu** : Traefik gère désormais automatiquement les sous-domaines (ex: `user-kali.favelas.eu`) via des labels Docker et une reconstruction dynamique des routes.
- 🔐 **Sécurité Renforcée (2FA)** : Support de l'authentification à deux facteurs (TOTP) pour sécuriser votre compte.
- ⚡ **Tiers de Ressources (QoS)** : Allocation automatique de CPU et RAM selon votre rôle (FREE, PRO, VIP/ADMIN).
- 🌐 **Accès Remote via Cloudflare** : Tunneling pré-configuré pour une exposition sécurisée sur le web via `favelas.eu`.
- 📊 **Dashboard Avancé** : Statistiques d'utilisation en temps réel et suivi des sessions de lab.

---

## 🛠️ Pré-requis d'Installation

1. **[Docker Desktop](https://www.docker.com/products/docker-desktop/)** : Doit être configuré (Enable Docker Compose V2).
2. **[Python 3.9+](https://www.python.org/downloads/)**
3. **[Node.js 18+](https://nodejs.org/)**
4. **[Cloudflared](https://developers.cloudflare.com/cloudflare-one/connections/connect-apps/install-and-setup/installation/)** (Optionnel, pour le tunnel).

---

## 🚀 Démarrage Rapide

### Étape 1 : Infrastructure & Routage (Traefik)

Traefik est le cœur du réseau. Il écoute le socket Docker pour créer les routes au vol.

```bash
cd backend
docker-compose -f docker-compose.traefik.yml up -d
```

### Étape 2 : Backend API (FastAPI)

L'API orchestre la création des machines Kali et la gestion utilisateur.

```bash
cd backend
# Installation des dépendances
pip install -r requirements.txt

# Initialisation optionnelle de l'Admin
python set_admin_special.py --email admin@example.com

# Lancement
uvicorn main:app --reload
```
*L'API est accessible sur `http://api.kalilab.localhost` ou `https://api-lab.favelas.eu`.*

### Étape 3 : Frontend Dashboard (Next.js)

```bash
cd frontend
npm install
npm run dev
```
*Dashboard disponible sur `http://localhost:3000` ou `https://lab.favelas.eu`.*

### Étape 4 : Connexion Distante (Optionnel)

Si vous souhaitez exposer votre lab sur internet :
```bash
./run_tunnel.bat
```

---

## 🏗️ Architecture Technique

### 🛰️ Orchestration Docker
Le `docker_service.py` pilote l'API Docker pour :
- Spawner des images `kasmweb/kali-rolling-desktop`.
- Assigner des **Resource Limits** (ex: VIP = 4GB RAM, 2 CPUs).
- Générer des mots de passe VNC sécurisés au démarrage.

### 🛡️ Authentification
- **JWT** (JSON Web Tokens) pour la session.
- **BCrypt** pour le hachage des mots de passe.
- **2FA / TOTP** via l'application Google Authenticator ou FreeOTP.

### 🛣️ Routage Traefik
Le système utilise un mélange de **Docker Labels** et de **Dynamic File Config** (`dynamic_routes.yml`) pour assurer que le Frontend, le Backend et chaque instance Kali isolée cohabitent sur le même port 80/443.

---

## 🎮 Navigation dans le projet

* `/backend/app/services/` : Orchestration Docker & Services métiers.
* `/backend/app/routers/` : Endpoints API (Auth, Instances, Stats).
* `/frontend/components/` : Composants UI (Sidebar, AuthProvider, Chatbot).
* `/traefik_config/` : Configuration dynamique du routeur.

