import os
import pandas as pd


ENABLED_DUMP_REQUIRED_COLUMNS = [
    "Task ID",
    "Unit Task ID",
    "Entity Name",
    "Unit Name",
    "Function Name",
    "Supervisor",
    "Performer",
    "Performer2",
]

DUMP_REQUIRED_COLUMNS = [
    "Task ID",
    "Unit Task ID",
    "Entity Name",
    "Unit Name",
    "Function Name",
    "State",
    "TaskEnableDisable",
    "UnitTaskEnableDisable"
]

TASK_REQUIRED_COLUMNS = ["Task ID"]


def clean_columns(df):
    df.columns = [
        str(col).replace("\ufeff", "").replace("\n", " ").strip()
        for col in df.columns
    ]
    return df


def detect_file_type(file_path: str):
    with open(file_path, "rb") as f:
        first_bytes = f.read(100)

    if first_bytes.startswith(b"\xD0\xCF"):
        return "xls"

    if first_bytes.startswith(b"PK"):
        return "xlsx"

    if first_bytes.startswith(b"\xff\xfe") or first_bytes.startswith(b"<"):
        return "html"

    return "unknown"


def read_html_table(file_path: str, usecols: list):
    tables = pd.read_html(file_path, encoding="utf-16")

    for df in tables:
        df = clean_columns(df)

        # If headers came as first row instead of columns
        if not all(col in df.columns for col in usecols):
            first_row = df.iloc[0].astype(str).str.strip().tolist()
            if any(col in first_row for col in usecols):
                df.columns = first_row
                df = df.iloc[1:]
                df = clean_columns(df)

        if all(col in df.columns for col in usecols):
            return df[usecols]

    print("Available columns from file:")
    for df in tables:
        df = clean_columns(df)
        print(df.columns.tolist())

    raise ValueError(f"Required columns not found: {usecols}")


def read_uploaded_table(file_path: str, usecols: list):
    file_type = detect_file_type(file_path)

    if file_type == "xlsx":
        df = pd.read_excel(file_path, engine="openpyxl")
        df = clean_columns(df)
        return df[usecols]

    if file_type == "xls":
        df = pd.read_excel(file_path, engine="xlrd")
        df = clean_columns(df)
        return df[usecols]

    if file_type == "html":
        return read_html_table(file_path, usecols)

    raise ValueError("Unsupported file format")


def excel_to_parquet(excel_path: str, parquet_path: str, usecols: list):
    df = read_uploaded_table(excel_path, usecols)

    df.to_parquet(parquet_path, index=False)

    return parquet_path