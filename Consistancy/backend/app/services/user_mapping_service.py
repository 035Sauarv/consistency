import os
import re
import pandas as pd


LOCATION_COLS = [
    "Entity Name",
    "Unit Name",
    "Function Name"
]


def clean_key(value):
    if pd.isna(value):
        return ""

    text = str(value).strip().lower()
    text = text.replace("\xa0", " ")
    text = text.replace("&amp;", "&")
    text = re.sub(r"\s+", " ", text)
    text = re.sub(r"\s*-\s*", " - ", text)

    return text


def clean_display(value):
    if pd.isna(value):
        return ""

    return str(value).strip()


def get_performer2_col(df):
    if "Performer2" in df.columns:
        return "Performer2"

    if "Performer 2" in df.columns:
        return "Performer 2"

    return None


def unique_users(df, col):
    if not col or col not in df.columns:
        return []

    return (
        df[col]
        .dropna()
        .astype(str)
        .str.strip()
        .replace("", pd.NA)
        .dropna()
        .drop_duplicates()
        .tolist()
    )


def has_any_user(users):
    return (
        len(users["performers"]) > 0
        or len(users["reviewers"]) > 0
        or len(users["performer2"]) > 0
    )


def add_users(row, users, prefix):
    for i, user in enumerate(users, start=1):
        row[f"{prefix} {i}"] = user


def add_location_keys(df):
    df = df.copy()

    for col in LOCATION_COLS:
        if col not in df.columns:
            df[col] = ""

        df[col] = df[col].fillna("")
        df[col + "_key"] = df[col].apply(clean_key)

    return df


def build_user_maps(enabled_df):
    enabled_df = add_location_keys(enabled_df)

    performer2_col = get_performer2_col(enabled_df)

    exact_map = {}
    unit_map = {}

    exact_cols = [
        "Entity Name_key",
        "Unit Name_key",
        "Function Name_key",
    ]

    unit_cols = [
        "Entity Name_key",
        "Unit Name_key",
    ]

    for key, group in enabled_df.groupby(exact_cols, dropna=False):
        exact_map[key] = {
            "performers": unique_users(group, "Performer"),
            "reviewers": unique_users(group, "Supervisor"),
            "performer2": unique_users(group, performer2_col),
        }

    for key, group in enabled_df.groupby(unit_cols, dropna=False):
        unit_map[key] = {
            "performers": unique_users(group, "Performer"),
            "reviewers": unique_users(group, "Supervisor"),
            "performer2": unique_users(group, performer2_col),
        }

    print("TOTAL EXACT USER MAP LOCATIONS:", len(exact_map))
    print("TOTAL UNIT USER MAP LOCATIONS:", len(unit_map))

    return exact_map, unit_map


def get_users(row, exact_map, unit_map):
    entity = clean_key(row.get("Entity Name"))
    unit = clean_key(row.get("Unit Name"))
    function = clean_key(row.get("Function Name"))

    exact_key = (entity, unit, function)
    unit_key = (entity, unit)

    users = exact_map.get(exact_key)

    if users:
        if has_any_user(users):
            return users, "EXACT LOCATION MATCH"
        return users, "LOCATION FOUND BUT USER BLANK"

    users = unit_map.get(unit_key)

    if users:
        if has_any_user(users):
            return users, "UNIT LEVEL FALLBACK MATCH"
        return users, "UNIT FOUND BUT USER BLANK"

    return None, "LOCATION NOT FOUND IN ENABLED DUMP"


def mapping_status(users):
    if not has_any_user(users):
        return "USER BLANK"

    total = (
        len(users["performers"])
        + len(users["reviewers"])
        + len(users["performer2"])
    )

    return "MULTIPLE USERS" if total > 3 else "USER MAPPED"


def map_missing(missing_df, exact_map, unit_map):
    output = []

    for _, row in missing_df.iterrows():
        users, match_type = get_users(row, exact_map, unit_map)

        out = {
            "Task ID": row.get("Task ID"),
            "Entity Name": row.get("Entity Name"),
            "Unit Name": row.get("Unit Name"),
            "Function Name": row.get("Function Name"),
            "State": row.get("State"),
            "Consistency Status": "MISSING",
            "Match Type": match_type,
        }

        if not users:
            out["Mapping Status"] = "LOCATION NOT FOUND"
        else:
            add_users(out, users["performers"], "Performer")
            add_users(out, users["reviewers"], "Reviewer")
            add_users(out, users["performer2"], "Second Performer")
            out["Mapping Status"] = mapping_status(users)

        output.append(out)

    return pd.DataFrame(output)


def map_disable(disable_df, exact_map, unit_map):
    output = []

    performer2_col = get_performer2_col(disable_df)

    for _, row in disable_df.iterrows():
        users, match_type = get_users(row, exact_map, unit_map)

        old_performer = clean_display(row.get("Performer"))
        old_reviewer = clean_display(row.get("Supervisor"))
        old_performer2 = clean_display(row.get(performer2_col))

        out = {
            "Task ID": row.get("Task ID"),
            "Unit Task ID": row.get("Unit Task ID"),
            "Entity Name": row.get("Entity Name"),
            "Unit Name": row.get("Unit Name"),
            "Function Name": row.get("Function Name"),
            "State": row.get("State"),
            "Consistency Status": "DISABLE",
            "Match Type": match_type,
            "Old Performer": old_performer,
            "Old Reviewer": old_reviewer,
            "Old Second Performer": old_performer2,
        }

        if not users:
            out["Mapping Status"] = "LOCATION NOT FOUND"
            out["User Change Needed"] = "YES"
        else:
            add_users(out, users["performers"], "Current Performer")
            add_users(out, users["reviewers"], "Current Reviewer")
            add_users(out, users["performer2"], "Current Second Performer")

            performer_match = old_performer in users["performers"]
            reviewer_match = old_reviewer in users["reviewers"]
            performer2_match = old_performer2 in users["performer2"]

            out["User Change Needed"] = (
                "NO"
                if performer_match and reviewer_match and performer2_match
                else "YES"
            )

            out["Mapping Status"] = mapping_status(users)

        output.append(out)

    return pd.DataFrame(output)


def run_user_mapping_logic(user_id):
    report_file = f"reports/{user_id}/consistency_report.xlsx"
    enabled_file = f"uploads/{user_id}/enabled_dump.parquet"

    output_folder = f"reports/{user_id}"
    os.makedirs(output_folder, exist_ok=True)

    missing_report = f"{output_folder}/missing_user_mapping_report.xlsx"
    disable_report = f"{output_folder}/disable_user_mapping_report.xlsx"

    if not os.path.exists(report_file):
        return {
            "success": False,
            "message": "Consistency report not found. Run consistency first."
        }

    if not os.path.exists(enabled_file):
        return {
            "success": False,
            "message": "Enabled dump not found. Upload enabled dump first."
        }

    enabled_df = pd.read_parquet(enabled_file)
    print("ENABLED FILE PATH:", enabled_file)

    print("ENABLED ROWS:", len(enabled_df))
    print("ENABLED COLUMNS:", enabled_df.columns.tolist())

    print(
        enabled_df[
            enabled_df["Unit Name"]
            .astype(str)
            .str.contains(
                "Tiruvannamalai",
                case=False,
                na=False
            )
        ][[
            "Entity Name",
            "Unit Name",
            "Function Name",
            "Supervisor",
            "Performer",
            "Performer2"
        ]].head(20)
    )


    missing_df = pd.read_excel(report_file, sheet_name="Missing_Only")
    disable_df = pd.read_excel(report_file, sheet_name="Disable_Only")

    exact_map, unit_map = build_user_maps(enabled_df)

    missing_output = map_missing(missing_df, exact_map, unit_map)
    disable_output = map_disable(disable_df, exact_map, unit_map)

    missing_output.to_excel(missing_report, index=False)
    disable_output.to_excel(disable_report, index=False)

    return {
        "success": True,
        "missing_rows": len(missing_output),
        "disable_rows": len(disable_output),
        "missing_report": missing_report,
        "disable_report": disable_report
    }