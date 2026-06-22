from fastapi import HTTPException


def check_export_allowed(user, db):
    if user.is_super_admin:
        return True

    if user.plan == "PRO":
        return True

    if user.plan == "FREE":
        if user.exports_used >= 1:
            raise HTTPException(
                status_code=403,
                detail="Free export limit reached. Please upgrade to continue."
            )

        user.exports_used += 1
        db.commit()
        db.refresh(user)

        return True

    raise HTTPException(
        status_code=403,
        detail="Invalid subscription plan"
    )