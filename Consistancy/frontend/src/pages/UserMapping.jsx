import { useState } from "react";
import {
    UploadCloud,
    Users,
    PlayCircle,
    Download,
    FileSpreadsheet,
    CheckCircle,
    AlertTriangle,
} from "lucide-react";

import API from "../services/api";
import "../styles/UserMapping.css";

function UserMapping() {
    const [file, setFile] = useState(null);
    const [uploadStatus, setUploadStatus] = useState("");
    const [loadingUpload, setLoadingUpload] = useState(false);
    const [loadingRun, setLoadingRun] = useState(false);
    const [result, setResult] = useState(null);

    const uploadEnabledDump = async () => {
        if (!file) {
            alert("Please select full/enabled dump file");
            return;
        }

        const formData = new FormData();
        formData.append("file", file);

        try {
            setLoadingUpload(true);
            setUploadStatus("Uploading...");

            await API.post("/upload/enabled-dump", formData, {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            });

            setUploadStatus("Full dump uploaded successfully");
        } catch (error) {
            setUploadStatus("Upload failed");
            alert(
                error?.response?.data?.detail ||
                "Full dump upload failed"
            );
        } finally {
            setLoadingUpload(false);
        }
    };

    const runUserMapping = async () => {
        try {
            setLoadingRun(true);

            const res = await API.post("/user-mapping/run");

            setResult(res.data);
        } catch (error) {
            alert(
                error?.response?.data?.detail ||
                error?.response?.data?.message ||
                "User mapping failed"
            );
        } finally {
            setLoadingRun(false);
        }
    };

    const downloadFile = async (type) => {
        try {
            const res = await API.get(
                `/user-mapping/download/${type}`,
                {
                    responseType: "blob",
                }
            );

            const filename =
                type === "missing"
                    ? "missing_user_mapping_report.xlsx"
                    : "disable_user_mapping_report.xlsx";

            const url = window.URL.createObjectURL(
                new Blob([res.data])
            );

            const link = document.createElement("a");
            link.href = url;
            link.setAttribute("download", filename);

            document.body.appendChild(link);
            link.click();
            link.remove();

            window.URL.revokeObjectURL(url);
        } catch {
            alert("Report not found. Please run user mapping first.");
        }
    };

    return (
        <div className="user-mapping-page">
            <div className="user-mapping-header">
                <div>
                    <h1>User Mapping</h1>
                    <p>
                        Map current users for Missing and Disable tasks using
                        the latest full dump.
                    </p>
                </div>
            </div>

            <div className="mapping-grid">
                <div className="mapping-card">
                    <div className="card-icon blue">
                        <UploadCloud size={34} />
                    </div>

                    <h2>Upload Full Dump</h2>

                    <p>
                        Upload the dump containing Entity, Unit, Department,
                        Performer, Supervisor and Performer 2 data.
                    </p>

                    <label className="mapping-file-box">
                        <FileSpreadsheet size={30} />

                        <span>
                            {file ? file.name : "Choose full dump file"}
                        </span>

                        <input
                            type="file"
                            accept=".xls,.xlsx"
                            onChange={(e) => setFile(e.target.files[0])}
                        />
                    </label>

                    <button
                        className="mapping-btn"
                        onClick={uploadEnabledDump}
                        disabled={loadingUpload}
                    >
                        <UploadCloud size={18} />
                        {loadingUpload ? "Uploading..." : "Upload Full Dump"}
                    </button>

                    {uploadStatus && (
                        <div className="mapping-status">
                            <CheckCircle size={18} />
                            {uploadStatus}
                        </div>
                    )}
                </div>

                <div className="mapping-card">
                    <div className="card-icon green">
                        <Users size={34} />
                    </div>

                    <h2>Run User Mapping</h2>

                    <p>
                        This will read the latest consistency report and map
                        users for Missing and Disable tasks.
                    </p>

                    <div className="mapping-info">
                        <div>
                            <span>Input</span>
                            <strong>Consistency Report</strong>
                        </div>

                        <div>
                            <span>User Source</span>
                            <strong>Full Dump</strong>
                        </div>

                        <div>
                            <span>Output</span>
                            <strong>2 Excel Reports</strong>
                        </div>
                    </div>

                    <button
                        className="mapping-btn"
                        onClick={runUserMapping}
                        disabled={loadingRun}
                    >
                        <PlayCircle size={18} />
                        {loadingRun ? "Running..." : "Run User Mapping"}
                    </button>
                </div>
            </div>

            {!result && (
                <div className="mapping-empty">
                    <AlertTriangle size={44} />
                    <h3>No user mapping generated yet</h3>
                    <p>
                        Upload full dump and click Run User Mapping.
                    </p>
                </div>
            )}

            {result && (
                <div className="mapping-result">
                    <h2>User Mapping Summary</h2>

                    <div className="mapping-summary-grid">
                        <div className="summary-box">
                            <p>Missing Tasks</p>
                            <h3>{result.missing_rows}</h3>
                        </div>

                        <div className="summary-box">
                            <p>Disable Tasks</p>
                            <h3>{result.disable_rows}</h3>
                        </div>
                    </div>

                    <div className="download-actions">
                        <button onClick={() => downloadFile("missing")}>
                            <Download size={18} />
                            Download Missing Mapping
                        </button>

                        <button onClick={() => downloadFile("disable")}>
                            <Download size={18} />
                            Download Disable Mapping
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

export default UserMapping;