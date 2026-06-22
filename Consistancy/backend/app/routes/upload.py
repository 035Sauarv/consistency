from fastapi import APIRouter, UploadFile, File, HTTPException, Depends
import shutil
import os

from app.services.file_service import (
    excel_to_parquet,
    DUMP_REQUIRED_COLUMNS,
    TASK_REQUIRED_COLUMNS,
    ENABLED_DUMP_REQUIRED_COLUMNS
)

from app.core.auth_dependency import get_current_user

router = APIRouter(prefix="/upload", tags=["Upload"])


def get_extension(filename: str):
    ext = os.path.splitext(filename)[1].lower()

    if ext not in [".xls", ".xlsx"]:
        raise HTTPException(
            status_code=400,
            detail="Only .xls and .xlsx files are allowed"
        )

    return ext


def get_user_upload_folder(user_id: int):
    folder = f"uploads/{user_id}"
    os.makedirs(folder, exist_ok=True)
    return folder


@router.post("/dump")
async def upload_dump(
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user)
):
    user_id = current_user.id
    folder = get_user_upload_folder(user_id)

    ext = get_extension(file.filename)

    excel_path = f"{folder}/client_dump{ext}"
    parquet_path = f"{folder}/client_dump.parquet"

    with open(excel_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    excel_to_parquet(
        excel_path,
        parquet_path,
        DUMP_REQUIRED_COLUMNS
    )

    if os.path.exists(excel_path):
        os.remove(excel_path)

    return {
        "message": "Dump uploaded and converted to parquet",
        "parquet_file": parquet_path
    }


@router.post("/tasks")
async def upload_tasks(
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user)
):
    user_id = current_user.id
    folder = get_user_upload_folder(user_id)

    ext = get_extension(file.filename)

    excel_path = f"{folder}/task_ids{ext}"
    parquet_path = f"{folder}/task_ids.parquet"

    with open(excel_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    excel_to_parquet(
        excel_path,
        parquet_path,
        TASK_REQUIRED_COLUMNS
    )

    if os.path.exists(excel_path):
        os.remove(excel_path)

    return {
        "message": "Tasks uploaded and converted to parquet",
        "parquet_file": parquet_path
    }

@router.post("/enabled-dump")
async def upload_enabled_dump(
    file: UploadFile = File(...),
    current_user=Depends(get_current_user)
):
    user_id = current_user.id
    folder = get_user_upload_folder(user_id)

    ext = get_extension(file.filename)

    excel_path = f"{folder}/enabled_dump{ext}"
    parquet_path = f"{folder}/enabled_dump.parquet"

    with open(excel_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    excel_to_parquet(
        excel_path,
        parquet_path,
        ENABLED_DUMP_REQUIRED_COLUMNS
    )

    if os.path.exists(excel_path):
        os.remove(excel_path)

    return {
        "success": True,
        "message": "Enabled dump uploaded successfully"
    }