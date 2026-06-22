from fastapi import APIRouter
from app.services.discovery_service import discover_data

router = APIRouter(
    prefix="/discovery",
    tags=["Discovery"]
)

@router.get("/")
def discovery():
    return discover_data()