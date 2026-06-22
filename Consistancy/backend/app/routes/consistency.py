from fastapi import APIRouter, Depends, BackgroundTasks
from fastapi.responses import FileResponse
from fastapi import HTTPException

from app.models.consistency_request import ConsistencyRequest
from app.services.consistency_service import run_consistency_logic
from app.core.auth_dependency import get_current_user
import os,glob
from fastapi import BackgroundTasks

from app.core.subscription import check_export_allowed
from app.database.database import get_db
from sqlalchemy.orm import Session



router = APIRouter(
    prefix="/consistency",
    tags=["Consistency"]
)


@router.post("/run")
def run_consistency(
    req: ConsistencyRequest,
    current_user: dict = Depends(get_current_user)
):
    user_id = current_user.id
    return run_consistency_logic(req, user_id)


def cleanup_user_files(user_id):
    upload_folder = f"uploads/{user_id}"
    report_folder = f"reports/{user_id}"

    if os.path.exists(upload_folder):
        for file in glob.glob(f"{upload_folder}/*"):
            os.remove(file)

    if os.path.exists(report_folder):
        for file in glob.glob(f"{report_folder}/*"):
            os.remove(file)

@router.get("/download")
def download_report(
    background_tasks: BackgroundTasks,
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):
    check_export_allowed(current_user, db)

    user_id = current_user.id
    report_path = f"reports/{user_id}/consistency_report.xlsx"

    if not os.path.exists(report_path):
        raise HTTPException(
            status_code=404,
            detail="Report not found. Please run consistency first."
        )

    background_tasks.add_task(
        cleanup_user_files,
        user_id
    )

    return FileResponse(
        path=report_path,
        filename="consistency_report.xlsx",
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    )