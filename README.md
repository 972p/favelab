# KaliLab Platform 🚀

Bienvenue sur KaliLab, votre plateforme de pentesting à la demande. Ce projet permet de spawner dynamiquement et de manière sécurisée des conteneurs isolés **Kali Linux** accessibles directement depuis votre navigateur web, avec du routage sub-domain dynamique.

Le projet est divisé en deux parties principales :
- Un **Backend** en Python/FastAPI pour l'orchestration via les sockets Docker.
- Un **Frontend** en React/Next.js offrant un superbe Dashboard d'interface.

---

## 🛠️ Pré-requis d'Installation

Avant de commencer, assurez-vous d'avoir les logiciels suivants installés sur votre machine (Windows/Mac/Linux) :
1. **[Docker Desktop](https://www.docker.com/products/docker-desktop/)** (doit être configuré et en cours d'exécution).
2. **[Python 3.9+](https://www.python.org/downloads/)**
3. **[Node.js 18+](https://nodejs.org/)** (vient avec la commande `npm`)

---

## 🚀 Démarrage Rapide (Step-by-step)

Suivez ces étapes dans l'ordre pour lancer complètement la plateforme. Vous devrez ouvrir **deux terminaux distincts**.

### Étape 1 : Démarrer le Routeur Traefik (Backend)

Traefik écoute Docker et va se charger de rediriger dynamiquement le trafic vers votre machine Kali en utilisant de belles URL (ex: *https://user.kalilab.localhost*).

Ouvrez un terminal et exécutez vos commandes :
```bash
cd backend
docker-compose up -d
```
*(Cela va télécharger l'image Traefik et lancer le conteneur en arrière-plan).*

### Étape 2 : Lancer l'API FastAPI (Backend)

L'API orchestre de son côté la création des machines Kali et la gestion de vos utilisateurs.

Toujours dans le dossier `backend` :
```bash
# 1. Optionnel mais recommandé : Créez un environnement virtuel Python
python -m venv venv
# Activez-le (Sous Windows) :
venv\Scripts\activate
# (Sous Mac/Linux) : "source venv/bin/activate"

# 2. Installez les dépendances
pip install -r requirements.txt

# 3. Démarrez le serveur (Restez sur ce terminal)
uvicorn main:app --reload
```
L'API est maintenant disponible sur `http://localhost:8000`.

### Étape 3 : Lancer le Dashboard (Frontend)

Ouvrez un **NOUVEAU** terminal pour le frontend.

```bash
cd frontend

# 1. Installez les paquets (la première fois)
npm install

# 2. Démarrez le serveur de développement React
npm run dev
```
Le Frontend est maintenant disponible sur `http://localhost:3000`.

---

## 🎮 Comment ça marche ?

1. Rendez-vous sur [http://localhost:3000](http://localhost:3000) dans votre navigateur.
2. Admirez l'interface.
3. Cliquez sur le bouton **"Lancer Kali Linux"**.
4. Le Backend enverra une demande à Docker qui va lancer l'image `kasmweb/kali-linux-full`.
5. Traefik assignera les accès au port. Vous profiterez de Kali !

## 🏗️ Architecture des Dossiers

* `/backend/`
  * `app/` : Logique de l'API (Authentifications, Modèles BDD, Routes).
  * `app/services/docker_service.py` : Pilote Docker via l'API, alloue les CPU/RAM, génère les tokens sécurisés.
  * `docker-compose.yml` : Gère le réseau local et le routeur Traefik.
* `/frontend/` 
  * `app/page.tsx` : Dashboard Principal (Graphiques, Stats).
  * `app/support/page.tsx` : Interface de support utilisateur.
  * `components/Chatbot.tsx` : Assistant intelligent intégré.
  * `app/globals.css` : Styles fondamentaux du mode Sombre / Glassmorphism.
