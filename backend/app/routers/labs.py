from fastapi import APIRouter, Depends, HTTPException
from app.utils.auth import get_current_user
from app.services.docker_service import client
import docker
import logging

router = APIRouter(prefix="/api/labs", tags=["Labs"])

@router.post("/verify/{exercise_id}")
async def verify_exercise(exercise_id: str, current_user: any = Depends(get_current_user)):
    user_id = current_user.id
    container_name = f"kali_user_{user_id}"
    
    try:
        container = client.containers.get(container_name)
        if container.status != "running":
            raise HTTPException(status_code=400, detail="Votre instance Kali n'est pas lancée.")
            
        if exercise_id == "linux-cli":
            # Check for directory, file, content and permissions
            check_cmd = "test -d /home/kasm_user/FaveLab && [ \"$(cat /home/kasm_user/FaveLab/notes.txt)\" = 'Hello Hacker' ] && stat -c '%a' /home/kasm_user/FaveLab/notes.txt"
            result = container.exec_run(["sh", "-c", check_cmd])
            
            output = result.output.decode().strip()
            if result.exit_code == 0 and output == "600":
                return {
                    "success": True, 
                    "message": "Excellent ! Le dossier, le fichier (avec le bon contenu) et les permissions 600 ont été vérifiés."
                }
            else:
                return {
                    "success": False, 
                    "message": "Vérification échouée. Assurez-vous d'avoir créé ~/FaveLab, le fichier notes.txt avec 'Hello Hacker', et permissions 600."
                }
        
        elif exercise_id == "nmap":
            # Check for scan_report.txt and specific content
            check_cmd = "grep -q '6901/tcp' /home/kasm_user/scan_report.txt && grep -q 'Nmap scan report' /home/kasm_user/scan_report.txt"
            result = container.exec_run(["sh", "-c", check_cmd])
            if result.exit_code == 0:
                return {"success": True, "message": "Parfait ! Le fichier scan_report.txt contient bien les informations du service VNC."}
            else:
                return {"success": False, "message": "Vérification échouée. Le fichier scan_report.txt est manquant ou ne contient pas le scan du port 6901."}

        elif exercise_id == "msfconsole":
            # Check for the generated shell.elf (ensure it's actually an ELF)
            check_cmd = "file /home/kasm_user/shell.elf | grep -q 'ELF'"
            result = container.exec_run(["sh", "-c", check_cmd])
            if result.exit_code == 0:
                return {"success": True, "message": "Félicitations ! Le payload shell.elf (format ELF) a été détecté."}
            else:
                return {"success": False, "message": "Vérification échouée. Le fichier shell.elf est introuvable ou n'est pas au format ELF."}

        elif exercise_id == "sqlmap":
            # Check for sqlmap output directory or log
            check_cmd = "ls /home/kasm_user/.local/share/sqlmap/output/localhost/log"
            result = container.exec_run(["sh", "-c", check_cmd])
            if result.exit_code == 0:
                return {"success": True, "message": "Super ! SQLmap a bien enregistré des activités sur localhost."}
            else:
                return {"success": False, "message": "Vérification échouée. SQLmap n'a pas laissé de traces d'exploitation sur localhost."}

        elif exercise_id == "john":
            # Check for john.pot and the cracked password 'secret'
            check_cmd = "john --show /home/kasm_user/hash.txt | grep -q 'secret'"
            result = container.exec_run(["sh", "-c", check_cmd])
            if result.exit_code == 0:
                return {"success": True, "message": "Bravo ! John the Ripper a réussi à casser le hash et à trouver le mot de passe 'secret'."}
            else:
                return {"success": False, "message": "Vérification échouée. Le hash n'a pas été cassé ou le fichier hash.txt est introuvable."}

        # Add more verifications as needed
        return {"success": False, "message": "Cette vérification n'est pas encore automatisée pour cet outil."}

    except docker.errors.NotFound:
        raise HTTPException(status_code=404, detail="Instance Kali introuvable. Lancez-la d'abord.")
    except Exception as e:
        logging.error(f"Lab Verification Error: {e}")
        raise HTTPException(status_code=500, detail="Erreur lors de la validation du labo.")
