import duckdb


DUMP_PARQUET = "uploads/client_dump.parquet"


def discover_data():
    con = duckdb.connect()

    states = con.execute(f"""
        SELECT DISTINCT "State"
        FROM read_parquet('{DUMP_PARQUET}')
        WHERE "State" IS NOT NULL
        ORDER BY "State"
    """).fetchdf()["State"].tolist()

    entities = con.execute(f"""
        SELECT DISTINCT "Entity Name"
        FROM read_parquet('{DUMP_PARQUET}')
        WHERE "Entity Name" IS NOT NULL
        ORDER BY "Entity Name"
    """).fetchdf()["Entity Name"].tolist()

    units = con.execute(f"""
        SELECT DISTINCT "Unit Name"
        FROM read_parquet('{DUMP_PARQUET}')
        WHERE "Unit Name" IS NOT NULL
        ORDER BY "Unit Name"
    """).fetchdf()["Unit Name"].tolist()

    departments = con.execute(f"""
        SELECT DISTINCT "Function Name"
        FROM read_parquet('{DUMP_PARQUET}')
        WHERE "Function Name" IS NOT NULL
        ORDER BY "Function Name"
    """).fetchdf()["Function Name"].tolist()

    task_count = con.execute(f"""
        SELECT COUNT(DISTINCT "Task ID") AS cnt
        FROM read_parquet('{DUMP_PARQUET}')
    """).fetchone()[0]

    return {
        "states": states,
        "entities": entities,
        "units": units,
        "departments": departments,
        "task_count": task_count
    }