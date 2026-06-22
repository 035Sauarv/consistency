from fastapi import APIRouter
from sqlalchemy.orm import Session
from fastapi import Depends
from app.database.database import get_db
from app.core.auth_dependency import get_current_user
from app.models.user import User

from app.schemas.auth import GoogleLoginRequest
from app.services.auth_service import google_login_user



from app.schemas.auth import (
    RegisterRequest,
    LoginRequest,
    ForgotPasswordRequest,
    ResetPasswordRequest
)

from app.services.auth_service import (
    register_user,
    login_user,
    forgot_password,
    reset_password
)

router = APIRouter(
    prefix="/auth",
    tags=["Auth"]
)


@router.post("/register")
def register(
    req: RegisterRequest,
    db: Session = Depends(get_db)
):
    return register_user(req, db)


@router.post("/login")
def login(
    req: LoginRequest,
    db: Session = Depends(get_db)
):
    return login_user(req, db)

@router.get("/me")
def get_me(
    current_user: User = Depends(get_current_user)
):
    return {
        "success": True,
        "user": {
            "id": current_user.id,
            "full_name": current_user.full_name,
            "email": current_user.email
        }
    }

@router.post("/forgot-password")
def forgot_password_route(req: ForgotPasswordRequest):
    return forgot_password(req)


@router.post("/reset-password")
def reset_password_route(req: ResetPasswordRequest):
    return reset_password(req)


@router.post("/google-login")
def google_login(
    req: GoogleLoginRequest,
    db: Session = Depends(get_db)
):
    return google_login_user(req, db)