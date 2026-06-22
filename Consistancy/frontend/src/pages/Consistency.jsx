import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    PlayCircle,
    Download,
    Search,
    CheckCircle,
    AlertTriangle,
    XCircle,
    ListChecks,
} from "lucide-react";

import API from "../services/api";
import "../styles/Consistency.css";
import MultiSelectDropdown from "../components/MultiSelectDropdown";

function Consistency() {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        consistency_type: "department",
        departments: ["ALL"],
        entities: ["ALL"],
        units: ["ALL"],
        states: ["ALL"],
    });

    const [result, setResult] = useState(null);
    const [search, setSearch] = useState("");
    const [activeTab, setActiveTab] = useState("ALL");
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(false);
    const [locations, setLocations] = useState([]);

    const rowsPerPage = 10;

    useEffect(() => {
        loadSelection();
    }, []);

    const loadSelection = async () => {
        try {
            const res = await API.get("/selection/");
            setLocations(res.data.locations || []);
        } catch {
            alert("Please upload dump file first");
        }
    };

    const cleanPayload = () => {
        return {
            consistency_type: form.consistency_type,
            departments: form.departments.includes("ALL") ? [] : form.departments,
            entities: form.entities.includes("ALL") ? [] : form.entities,
            units: form.units.includes("ALL") ? [] : form.units,
            states: form.states.includes("ALL") ? [] : form.states,
        };
    };

    const runConsistency = async () => {
        try {
            setLoading(true);
            setPage(1);

            const payload = cleanPayload();
            console.log("Payload:", payload);

            const res = await API.post("/consistency/run", payload);
            setResult(res.data);
        } catch (error) {
            alert(error?.response?.data?.detail || "Consistency run failed");
        } finally {
            setLoading(false);
        }
    };

    const downloadReport = async () => {
        try {
            const res = await API.get("/consistency/download", {
                responseType: "blob",
            });

            const url = window.URL.createObjectURL(new Blob([res.data]));
            const link = document.createElement("a");

            link.href = url;
            link.setAttribute("download", "consistency_report.xlsx");

            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            if (error.response?.status === 403) {
                navigate("/subscription");
                return;
            }

            alert("Download failed");
        }
    };

    const getUnique = (data, key) => {
        return [...new Set(data.map((item) => item[key]).filter(Boolean))];
    };

    const selectedStates = form.states.includes("ALL") ? [] : form.states;
    const selectedEntities = form.entities.includes("ALL") ? [] : form.entities;
    const selectedUnits = form.units.includes("ALL") ? [] : form.units;

    const filteredByState = selectedStates.length
        ? locations.filter((item) => selectedStates.includes(item["State"]))
        : locations;

    const filteredByEntity = selectedEntities.length
        ? filteredByState.filter((item) =>
            selectedEntities.includes(item["Entity Name"])
        )
        : filteredByState;

    const filteredByUnit = selectedUnits.length
        ? filteredByEntity.filter((item) =>
            selectedUnits.includes(item["Unit Name"])
        )
        : filteredByEntity;

    const stateOptions = getUnique(locations, "State");
    const entityOptions = getUnique(filteredByState, "Entity Name");
    const unitOptions = getUnique(filteredByEntity, "Unit Name");
    const departmentOptions = getUnique(filteredByUnit, "Function Name");

    const data = result?.preview || [];

    const filteredData = data.filter((row) => {
        const status = row["Consistency Status"];
        const matchTab = activeTab === "ALL" || status === activeTab;

        const text = Object.values(row)
            .join(" ")
            .toLowerCase();

        return matchTab && text.includes(search.toLowerCase());
    });

    const totalPages = Math.ceil(filteredData.length / rowsPerPage);

    const paginatedData = filteredData.slice(
        (page - 1) * rowsPerPage,
        page * rowsPerPage
    );

    return (
        <div className="consistency-page">
            <div className="consistency-header">
                <div>
                    <h1>Run Consistency</h1>
                    <p>
                        Select filters, run validation, review results,
                        and download audit-ready Excel report.
                    </p>
                </div>

                {result && (
                    <button className="download-top-btn" onClick={downloadReport}>
                        <Download size={18} />
                        Download Report
                    </button>
                )}
            </div>

            <div className="filter-card">
                <div className="filter-title">
                    <ListChecks size={22} />
                    <h2>Consistency Filters</h2>
                </div>

                <div className="filter-grid">
                    <div className="consistency-type-field">
                        <label>Consistency Type</label>

                        <select
                            value={form.consistency_type}
                            onChange={(e) =>
                                setForm({
                                    ...form,
                                    consistency_type: e.target.value,
                                })
                            }
                        >
                            <option value="department">Department Wise</option>
                            <option value="unit">Unit Wise</option>
                            <option value="entity">Entity Wise</option>
                            <option value="state">State Wise</option>
                        </select>
                    </div>

                    <MultiSelectDropdown
                        label="States"
                        options={stateOptions}
                        selected={form.states}
                        onChange={(values) =>
                            setForm({
                                ...form,
                                states: values,
                                entities: ["ALL"],
                                units: ["ALL"],
                                departments: ["ALL"],
                            })
                        }
                        allLabel="All States"
                    />

                    <MultiSelectDropdown
                        label="Entities"
                        options={entityOptions}
                        selected={form.entities}
                        onChange={(values) =>
                            setForm({
                                ...form,
                                entities: values,
                                units: ["ALL"],
                                departments: ["ALL"],
                            })
                        }
                        allLabel="All Entities"
                    />

                    <MultiSelectDropdown
                        label="Units"
                        options={unitOptions}
                        selected={form.units}
                        onChange={(values) =>
                            setForm({
                                ...form,
                                units: values,
                                departments: ["ALL"],
                            })
                        }
                        allLabel="All Units"
                    />

                    <MultiSelectDropdown
                        label="Departments"
                        options={departmentOptions}
                        selected={form.departments}
                        onChange={(values) =>
                            setForm({
                                ...form,
                                departments: values,
                            })
                        }
                        allLabel="All Departments"
                    />

                    <div className="filter-action">
                        <button
                            className="run-btn"
                            onClick={runConsistency}
                            disabled={loading}
                        >
                            <PlayCircle size={20} />
                            {loading ? "Running..." : "Run Consistency"}
                        </button>
                    </div>
                </div>
            </div>

            {result && (
                <>
                    <div className="summary-grid">
                        <div className="summary-card">
                            <CheckCircle />
                            <p>Total Rows</p>
                            <h3>{result.rows_found}</h3>
                        </div>

                        <div className="summary-card success">
                            <CheckCircle />
                            <p>Enable</p>
                            <h3>{result.enable_count}</h3>
                        </div>

                        <div className="summary-card warning">
                            <AlertTriangle />
                            <p>Disable</p>
                            <h3>{result.disable_count}</h3>
                        </div>

                        <div className="summary-card danger">
                            <XCircle />
                            <p>Missing</p>
                            <h3>{result.missing_count}</h3>
                        </div>

                        <div className="summary-card purple">
                            <ListChecks />
                            <p>Total Task IDs</p>
                            <h3>{result.task_ids_found}</h3>
                        </div>
                    </div>

                    <div className="table-card">
                        <div className="table-tabs">
                            {["ALL", "ENABLE", "DISABLE", "MISSING"].map((tab) => (
                                <button
                                    key={tab}
                                    className={activeTab === tab ? "active-tab" : ""}
                                    onClick={() => {
                                        setActiveTab(tab);
                                        setPage(1);
                                    }}
                                >
                                    {tab === "ALL" ? "All Data" : tab}
                                </button>
                            ))}
                        </div>

                        <div className="table-toolbar">
                            <div className="search-box">
                                <Search size={18} />
                                <input
                                    placeholder="Search task, unit, entity..."
                                    value={search}
                                    onChange={(e) => {
                                        setSearch(e.target.value);
                                        setPage(1);
                                    }}
                                />
                            </div>

                            <button className="export-btn" onClick={downloadReport}>
                                <Download size={18} />
                                Export
                            </button>
                        </div>

                        <div className="table-wrapper">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Task ID</th>
                                        <th>Unit Task ID</th>
                                        <th>Entity</th>
                                        <th>Unit</th>
                                        <th>Department</th>
                                        <th>State</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {paginatedData.map((row, index) => (
                                        <tr key={index}>
                                            <td>{row["Task ID"]}</td>
                                            <td>{row["Unit Task ID"] || "-"}</td>
                                            <td>{row["Entity Name"]}</td>
                                            <td>{row["Unit Name"]}</td>
                                            <td>{row["Function Name"]}</td>
                                            <td>{row["State"]}</td>
                                            <td>
                                                <span
                                                    className={`status-badge ${row[
                                                        "Consistency Status"
                                                    ]?.toLowerCase()}`}
                                                >
                                                    {row["Consistency Status"]}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div className="pagination">
                            <p>
                                Showing {paginatedData.length} of{" "}
                                {filteredData.length} preview rows
                            </p>

                            <div>
                                <button
                                    disabled={page === 1}
                                    onClick={() => setPage(page - 1)}
                                >
                                    Prev
                                </button>

                                <span>
                                    {page} / {totalPages || 1}
                                </span>

                                <button
                                    disabled={page === totalPages || totalPages === 0}
                                    onClick={() => setPage(page + 1)}
                                >
                                    Next
                                </button>
                            </div>
                        </div>
                    </div>
                </>
            )}

            {!result && (
                <div className="empty-run-card">
                    <PlayCircle size={52} />
                    <h3>No consistency run yet</h3>
                    <p>
                        Choose filters and click Run Consistency to generate summary
                        and preview table.
                    </p>
                </div>
            )}
        </div>
    );
}

export default Consistency;