from fastapi import HTTPException
from app.models.user import User
from app.core.security import hash_password, verify_password
from app.core.jwt_handler import create_access_token
from jose import JWTError
from app.database.database import SessionLocal
from app.core.jwt_handler import create_reset_token, decode_token
from app.services.email_service import send_reset_email
from google.oauth2 import id_token
from google.auth.transport import requests


GOOGLE_CLIENT_ID = "100174243787-vio6esqnajbum0jnca0ofdgn65mtq9up.apps.googleusercontent.com"


def register_user(req, db):

    existing_user = db.query(User).filter(
        User.email == req.email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )

    user = User(
        full_name=req.full_name,
        email=req.email,
        password_hash=hash_password(req.password),
        is_verified=True
    )

    db.add(user)
    db.commit()
    db.refresh(user)

    return {
        "success": True,
        "message": "User registered successfully",
        "user_id": user.id,
        "email": user.email
    }


def login_user(req, db):

    user = db.query(User).filter(
        User.email == req.email
    ).first()

    if not user:
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    if not verify_password(req.password, user.password_hash):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    token = create_access_token(user.id)

    return {
        "success": True,
        "message": "Login successful",
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "full_name": user.full_name,
            "email": user.email
        }
    }


def forgot_password(req):
    db = SessionLocal()

    try:
        user = db.query(User).filter(
            User.email == req.email
        ).first()

        if not user:
            return {
                "success": True,
                "message": "If email exists, reset link has been generated"
            }

        token = create_reset_token(user.email)

        reset_link = f"http://localhost:5173/reset-password?token={token}"

        send_reset_email(
            user.email,
            reset_link
        )

        return {
            "success": True,
            "message": "Password reset link sent to your email"
        }
    
    finally:
        db.close()


def reset_password(req):
    db = SessionLocal()

    try:
        try:
            payload = decode_token(req.token)
        except JWTError:
            raise HTTPException(
                status_code=400,
                detail="Invalid or expired reset token"
            )

        if payload.get("type") != "password_reset":
            raise HTTPException(
                status_code=400,
                detail="Invalid token type"
            )

        email = payload.get("email")

        user = db.query(User).filter(
            User.email == email
        ).first()

        if not user:
            raise HTTPException(
                status_code=404,
                detail="User not found"
            )

        user.password_hash = hash_password(req.new_password)

        db.commit()

        return {
            "success": True,
            "message": "Password reset successfully"
        }

    finally:
        db.close()


def google_login_user(req, db):
    try:
        idinfo = id_token.verify_oauth2_token(
            req.credential,
            requests.Request(),
            GOOGLE_CLIENT_ID
        )

        email = idinfo.get("email")
        full_name = idinfo.get("name")

        user = db.query(User).filter(
            User.email == email
        ).first()

        if not user:
            user = User(
                full_name=full_name,
                email=email,
                password_hash="GOOGLE_LOGIN",
                is_verified=True
            )

            db.add(user)
            db.commit()
            db.refresh(user)

        token = create_access_token(user.id)

        return {
            "success": True,
            "message": "Google login successful",
            "access_token": token,
            "token_type": "bearer",
            "user": {
                "id": user.id,
                "full_name": user.full_name,
                "email": user.email
            }
        }

    except Exception:
        raise HTTPException(
            status_code=401,
            detail="Invalid Google token"
        )