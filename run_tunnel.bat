@echo off
echo ===================================================
echo 🚀 Lancement du Tunnel Cloudflare (FaveLab) 
echo ===================================================
echo.
echo Démarre le tunnel Cloudflare avec la config dans ~/.cloudflared/config.yml
echo.

cloudflared tunnel run favelab

pause
