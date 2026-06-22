import hmac
import hashlib
import os
from datetime import datetime, timedelta

import razorpay
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.core.auth_dependency import get_current_user
from app.models.user import User
from app.core.config import settings

router = APIRouter(prefix="/payment", tags=["Payment"])

RAZORPAY_KEY_ID = settings.RAZORPAY_KEY_ID
RAZORPAY_KEY_SECRET = settings.RAZORPAY_KEY_SECRET

client = razorpay.Client(
    auth=(RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET)
)


@router.post("/create-order")
def create_order(
    current_user: User = Depends(get_current_user)
):
    order = client.order.create({
        "amount": 10000,  # ₹100 in paise
        "currency": "INR",
        "receipt": f"sub_{current_user.id}",
        "payment_capture": 1
    })

    return {
        "success": True,
        "key_id": RAZORPAY_KEY_ID,
        "order": order
    }


@router.post("/verify")
def verify_payment(
    data: dict,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    order_id = data.get("razorpay_order_id")
    payment_id = data.get("razorpay_payment_id")
    signature = data.get("razorpay_signature")

    body = f"{order_id}|{payment_id}"

    expected_signature = hmac.new(
        RAZORPAY_KEY_SECRET.encode(),
        body.encode(),
        hashlib.sha256
    ).hexdigest()

    if expected_signature != signature:
        raise HTTPException(
            status_code=400,
            detail="Payment verification failed"
        )

    current_user.plan = "PRO"
    current_user.subscription_start = datetime.utcnow()
    current_user.subscription_end = datetime.utcnow() + timedelta(days=30)
    current_user.exports_used = 0

    db.commit()

    return {
        "success": True,
        "message": "Subscription activated"
    }