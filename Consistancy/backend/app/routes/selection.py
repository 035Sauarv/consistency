from fastapi import APIRouter, Depends
import pandas as pd
import os

from app.core.auth_dependency import get_current_user

router = APIRouter(
    prefix="/selection",
    tags=["Selection"]
)


@router.get("/")
def get_selection(current_user=Depends(get_current_user)):

    user_id = current_user.id
    file_path = f"uploads/{user_id}/client_dump.parquet"

    if not os.path.exists(file_path):
        return {
            "success": False,
            "message": "Please upload dump file first"
        }

    df = pd.read_parquet(file_path)

    location_cols = [
        "State",
        "Entity Name",
        "Unit Name",
        "Function Name"
    ]

    location_df = (
        df[location_cols]
        .dropna()
        .drop_duplicates()
    )

    return {
        "success": True,
        "locations": location_df.to_dict(orient="records")
    }