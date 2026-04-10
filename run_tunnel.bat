@echo off
echo ===================================================
echo 🚀 Lancement du Tunnel Cloudflare (KaliLab/FaveLab) 
echo ===================================================
echo.
echo Ce tunnel s'occupe de router les connexions provenant d'Internet 
echo vers ton instance locale Traefik (port 8888), l'API (port 8000), 
echo et le Frontend (port 3000) selon ta configuration Cloudflare.
echo.

cloudflared tunnel run cfdc212c-8c0e-4a22-9749-23a7d4e98370

pause
