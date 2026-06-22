import os
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse

from app.core.auth_dependency import get_current_user
from app.services.user_mapping_service import run_user_mapping_logic

router = APIRouter(
    prefix="/user-mapping",
    tags=["User Mapping"]
)


@router.post("/run")
def run_user_mapping(
    current_user=Depends(get_current_user)
):
    return run_user_mapping_logic(
        current_user.id
    )


@router.get("/download/missing")
def download_missing_mapping(
    current_user=Depends(get_current_user)
):
    file_path = (
        f"reports/{current_user.id}/"
        "missing_user_mapping_report.xlsx"
    )

    if not os.path.exists(file_path):
        raise HTTPException(
            status_code=404,
            detail="Missing user mapping report not found"
        )

    return FileResponse(
        path=file_path,
        filename="missing_user_mapping_report.xlsx",
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    )


@router.get("/download/disable")
def download_disable_mapping(
    current_user=Depends(get_current_user)
):
    file_path = (
        f"reports/{current_user.id}/"
        "disable_user_mapping_report.xlsx"
    )

    if not os.path.exists(file_path):
        raise HTTPException(
            status_code=404,
            detail="Disable user mapping report not found"
        )

    return FileResponse(
        path=file_path,
        filename="disable_user_mapping_report.xlsx",
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    )