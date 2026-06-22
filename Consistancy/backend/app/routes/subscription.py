from fastapi import APIRouter, Depends
from app.core.auth_dependency import get_current_user

router = APIRouter(
    prefix="/subscription",
    tags=["Subscription"]
)

@router.get("/me")
def get_subscription(
    current_user=Depends(get_current_user)
):
    remaining = 999999

    if current_user.plan == "FREE":
        remaining = max(
            0,
            1 - current_user.exports_used
        )

    return {
        "plan": current_user.plan,
        "exports_used": current_user.exports_used,
        "exports_remaining": remaining,
        "subscription_end": current_user.subscription_end,
        "is_super_admin": current_user.is_super_admin
    }