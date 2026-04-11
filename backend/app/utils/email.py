import os
import secrets
from fastapi_mail import ConnectionConfig, FastMail, MessageSchema, MessageType
from pydantic import EmailStr
from pathlib import Path

# Configuration de l'email via variables d'environnement
# Pour Gmail, utiliser un "Mot de passe d'application"
conf = ConnectionConfig(
    MAIL_USERNAME=os.getenv("MAIL_USERNAME", "ton-email@gmail.com"),
    MAIL_PASSWORD=os.getenv("MAIL_PASSWORD", "ton-password-app"),
    MAIL_FROM=os.getenv("MAIL_FROM", "ton-email@gmail.com"),
    MAIL_PORT=int(os.getenv("MAIL_PORT", 587)),
    MAIL_SERVER=os.getenv("MAIL_SERVER", "smtp.gmail.com"),
    MAIL_STARTTLS=True,
    MAIL_SSL_TLS=False,
    USE_CREDENTIALS=True,
    VALIDATE_CERTS=True,
    TEMPLATE_FOLDER=Path(__file__).parent.parent / 'templates',
)

async def send_verification_email(email: EmailStr, token: str):
    """Envoie le mail de confirmation avec le lien unique"""
    verification_url = f"https://lab.favelas.eu/verify?token={token}"
    
    html = f"""
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #0f172a; color: #f8fafc;">
        <h2 style="color: #ec4899; text-align: center;">Bienvenue sur FaveLab !</h2>
        <p>Merci de vous être inscrit sur la plateforme de laboratoire Kali Linux.</p>
        <p>Pour activer votre compte et accéder au lab, veuillez cliquer sur le bouton ci-dessous :</p>
        <div style="text-align: center; margin: 30px 0;">
            <a href="{verification_url}" style="background-color: #ec4899; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
                Activer mon compte
            </a>
        </div>
        <p style="font-size: 12px; color: #94a3b8; text-align: center;">
            Si le bouton ne fonctionne pas, copiez-collez ce lien : <br>
            <a href="{verification_url}" style="color: #38bdf8;">{verification_url}</a>
        </p>
        <hr style="border: 0; border-top: 1px solid #1e293b; margin: 20px 0;">
        <p style="font-size: 10px; color: #64748b; text-align: center;">Ceci est un email automatique, merci de ne pas y répondre.</p>
    </div>
    """

    message = MessageSchema(
        subject="Activation de votre compte FaveLab",
        recipients=[email],
        body=html,
        subtype=MessageType.html
    )

    fm = FastMail(conf)
    try:
        await fm.send_message(message)
        return True
    except Exception as e:
        print(f"Error sending email: {e}")
        return False

def generate_verification_token():
    return secrets.token_urlsafe(32)
