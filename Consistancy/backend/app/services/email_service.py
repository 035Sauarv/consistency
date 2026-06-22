import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart

from app.core.config import settings


def send_reset_email(
    email: str,
    reset_link: str
):
    msg = MIMEMultipart()

    msg["From"] = settings.EMAIL_USERNAME
    msg["To"] = email
    msg["Subject"] = "Reset Your Password"

    body = f"""
Hello,

Click the link below to reset your password:

{reset_link}

This link expires in 15 minutes.

Regards,
Consistency Engine Team
"""

    msg.attach(
        MIMEText(body, "plain")
    )

    server = smtplib.SMTP(
        "smtp.gmail.com",
        587
    )

    server.starttls()

    server.login(
        settings.EMAIL_USERNAME,
        settings.EMAIL_PASSWORD
    )

    server.send_message(msg)

    server.quit()