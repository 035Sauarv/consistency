import os
import pandas as pd
import numpy as np
import re


OUTPUT_COLUMNS = [
    "Task ID",
    "Unit Task ID",
    "Entity Name",
    "Unit Name",
    "Function Name",
    "State",
    "TaskEnableDisable",
    "UnitTaskEnableDisable",
    "Consistency Status"
]






def calculate_status(row):
    task_status = str(row.get("TaskEnableDisable", "")).strip().lower()
    unit_status = str(row.get("UnitTaskEnableDisable", "")).strip().lower()

    if task_status == "disable" or unit_status == "disable":
        return "DISABLE"

    return "ENABLE"


def get_location_cols(consistency_type):
    if consistency_type == "department":
        return ["Entity Name", "Unit Name", "Function Name"]

    if consistency_type == "unit":
        return ["Entity Name", "Unit Name"]

    if consistency_type == "entity":
        return ["Entity Name"]

    if consistency_type == "state":
        return ["State", "Entity Name", "Unit Name", "Function Name"]
        # return ["State"]

    return None


def clean_value(value):
    return re.sub(
        r"\s+",
        " ",
        str(value)
        .strip()

        .replace("\xa0", " ")
    )


def apply_filters(df, req):
    filtered = df.copy()

    if req.departments:
        departments = [clean_value(x) for x in req.departments]
        filtered = filtered[filtered["Function Name"].isin(departments)]

    if req.units:
        units = [clean_value(x) for x in req.units]
        filtered = filtered[filtered["Unit Name"].isin(units)]

    if req.entities:
        entities = [clean_value(x) for x in req.entities]
        filtered = filtered[filtered["Entity Name"].isin(entities)]

    if req.states:
        states = [clean_value(x) for x in req.states]
        filtered = filtered[filtered["State"].isin(states)]

    print("REQ STATES:", req.states)

    print(
        "DUMP STATES:",
        df["State"].dropna().unique()[:50]
    )
    return filtered

def run_consistency_logic(req, user_id):
    dump_file = f"uploads/{user_id}/client_dump.parquet"
    task_file = f"uploads/{user_id}/task_ids.parquet"

    report_folder = f"reports/{user_id}"
    os.makedirs(report_folder, exist_ok=True)

    report_file = f"{report_folder}/consistency_report.xlsx"

    if not os.path.exists(dump_file):
        return {
            "success": False,
            "message": "Dump file not found. Please upload dump first."
        }

    if not os.path.exists(task_file):
        return {
            "success": False,
            "message": "Task file not found. Please upload task file first."
        }

    dump_df = pd.read_parquet(dump_file)
    print("UPLOADED ROWS:", len(dump_df))
    task_df = pd.read_parquet(task_file)
    
    TEXT_COLS = [
    "State",
    "Entity Name",
    "Unit Name",
    "Function Name"
    ]

    for col in TEXT_COLS:
        if col in dump_df.columns:
            dump_df[col] = (
                dump_df[col]
                .astype(str)
                .str.strip()
                .str.replace("\xa0", " ", regex=False)
                .str.replace(r"\s+", " ", regex=True)
            )

    dump_df["Task ID"] = (
        dump_df["Task ID"]
        .astype(str)
        .str.replace(".0", "", regex=False)
        .str.strip()
    )

    task_df["Task ID"] = (
        task_df["Task ID"]
        .astype(str)
        .str.replace(".0", "", regex=False)
        .str.strip()
    )

    task_ids = task_df["Task ID"].dropna().unique().tolist()

   

    location_cols = get_location_cols(req.consistency_type)

    if location_cols is None:
        return {
            "success": False,
            "message": "Invalid consistency type"
        }

    scope_df = apply_filters(dump_df, req)
    full_dump_tasks = set(dump_df["Task ID"].dropna().unique())
    scope_tasks = set(scope_df["Task ID"].dropna().unique())
    task_file_tasks = set(task_ids)

    print("COMMON IN FULL DUMP:", task_file_tasks.intersection(full_dump_tasks))
    print("COMMON IN SELECTED SCOPE:", task_file_tasks.intersection(scope_tasks))

    missing_from_full_dump = task_file_tasks - full_dump_tasks
    print("TASKS NOT IN FULL DUMP:", list(missing_from_full_dump)[:20])

    check_task = "1803"



    if scope_df.empty:
        return {
            "success": False,
            "message": "No records found for selected filters"
        }

    locations_df = scope_df[location_cols].drop_duplicates()

    tasks_df = pd.DataFrame({
        "Task ID": task_ids
    })

    print("TASK FILE SAMPLE:", task_ids[:10])

    print(
        "SCOPE TASK SAMPLE:",
        scope_df["Task ID"].dropna().unique()[:30]
    )

    print(
        "COMMON TASKS:",
        set(task_ids).intersection(
            set(scope_df["Task ID"].dropna().unique())
        )
    )


    expected_df = locations_df.merge(
        tasks_df,
        how="cross"
    )

    actual_df = scope_df[
        scope_df["Task ID"].isin(task_ids)
    ].copy()

    actual_df["Consistency Status"] = actual_df.apply(
        calculate_status,
        axis=1
    )

    compare_cols = location_cols + ["Task ID"]
    print("REQ:", req)
    print("SCOPE ROWS:", len(scope_df))
    print("LOCATIONS:", len(locations_df))
    print("EXPECTED:", len(expected_df))
    print("ACTUAL:", len(actual_df))
    print("TASK IDS:", len(task_ids))
    merged = expected_df.merge(
        actual_df,
        on=compare_cols,
        how="left"
    )

    merged["Consistency Status"] = merged[
        "Consistency Status"
    ].fillna("MISSING")

    final_df = merged.reindex(columns=OUTPUT_COLUMNS)

    final_df.loc[
        final_df["Consistency Status"] == "MISSING",
        [
            "Unit Task ID",
            "TaskEnableDisable",
            "UnitTaskEnableDisable"
        ]
    ] = None

    final_df = final_df.replace({np.nan: None})

    summary_df = pd.pivot_table(
        final_df,
        index=[
            "Entity Name",
            "Unit Name",
            "Function Name",
            "State"
        ],
        columns="Consistency Status",
        values="Task ID",
        aggfunc="count",
        fill_value=0
    ).reset_index()

    for col in ["ENABLE", "DISABLE", "MISSING"]:
        if col not in summary_df.columns:
            summary_df[col] = 0

    summary_df["Total"] = (
        summary_df["ENABLE"]
        + summary_df["DISABLE"]
        + summary_df["MISSING"]
    )

    missing_df = final_df[
        final_df["Consistency Status"] == "MISSING"
    ]

    disable_df = final_df[
        final_df["Consistency Status"] == "DISABLE"
    ]

    enable_df = final_df[
        final_df["Consistency Status"] == "ENABLE"
    ]

    with pd.ExcelWriter(
        report_file,
        engine="openpyxl"
    ) as writer:
        summary_df.to_excel(
            writer,
            sheet_name="Summary",
            index=False
        )

        final_df.to_excel(
            writer,
            sheet_name="Details",
            index=False
        )

        missing_df.to_excel(
            writer,
            sheet_name="Missing_Only",
            index=False
        )

        disable_df.to_excel(
            writer,
            sheet_name="Disable_Only",
            index=False
        )

        enable_df.to_excel(
            writer,
            sheet_name="Enable_Only",
            index=False
        )

    preview_df = final_df.head(50)

    return {
        "success": True,
        "rows_found": len(final_df),
        "task_ids_found": int(final_df["Task ID"].nunique()),
        "enable_count": int(
            (final_df["Consistency Status"] == "ENABLE").sum()
        ),
        "disable_count": int(
            (final_df["Consistency Status"] == "DISABLE").sum()
        ),
        "missing_count": int(
            (final_df["Consistency Status"] == "MISSING").sum()
        ),
        "report_path": report_file,
        "preview": preview_df.to_dict(orient="records")
    }