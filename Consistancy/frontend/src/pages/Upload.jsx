import { useState } from "react";
import { UploadCloud, FileSpreadsheet, CheckCircle } from "lucide-react";
import API from "../services/api";
import "../styles/Upload.css";

function Upload() {
    const [dumpFile, setDumpFile] = useState(null);
    const [taskFile, setTaskFile] = useState(null);

    const [dumpStatus, setDumpStatus] = useState("");
    const [taskStatus, setTaskStatus] = useState("");

    const uploadDump = async () => {
        if (!dumpFile) {
            alert("Please select client dump file");
            return;
        }

        const formData = new FormData();
        formData.append("file", dumpFile);

        try {
            setDumpStatus("Uploading...");

            await API.post("/upload/dump", formData, {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            });

            setDumpStatus("Client dump uploaded successfully");
        } catch (error) {
            setDumpStatus("Upload failed");
            alert(error?.response?.data?.detail || "Dump upload failed");
        }
    };

    const uploadTasks = async () => {
        if (!taskFile) {
            alert("Please select task IDs file");
            return;
        }

        const formData = new FormData();
        formData.append("file", taskFile);

        try {
            setTaskStatus("Uploading...");

            await API.post("/upload/tasks", formData, {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            });

            setTaskStatus("Task IDs uploaded successfully");
        } catch (error) {
            setTaskStatus("Upload failed");
            alert(error?.response?.data?.detail || "Task upload failed");
        }
    };

    return (
        <div className="upload-page">
            <div className="upload-header">
                <div>
                    <h1>Upload Files</h1>
                    <p>Upload your client dump and task ID file securely.</p>
                </div>
            </div>

            <div className="upload-grid">
                <div className="upload-card">
                    <div className="upload-icon blue">
                        <UploadCloud size={34} />
                    </div>

                    <h2>Client Dump File</h2>
                    <p>
                        Upload the full client dump file containing task, entity,
                        unit, department and status data.
                    </p>

                    <label className="file-box">
                        <FileSpreadsheet size={28} />
                        <span>
                            {dumpFile ? dumpFile.name : "Choose client dump file"}
                        </span>

                        <input
                            type="file"
                            accept=".xls,.xlsx"
                            onChange={(e) => setDumpFile(e.target.files[0])}
                        />
                    </label>

                    <button onClick={uploadDump} className="upload-btn">
                        Upload Dump
                    </button>

                    {dumpStatus && (
                        <div className="status-message">
                            <CheckCircle size={18} />
                            {dumpStatus}
                        </div>
                    )}
                </div>

                <div className="upload-card">
                    <div className="upload-icon green">
                        <UploadCloud size={34} />
                    </div>

                    <h2>Task IDs File</h2>
                    <p>
                        Upload the file containing only the task IDs that need
                        to be checked for consistency.
                    </p>

                    <label className="file-box">
                        <FileSpreadsheet size={28} />
                        <span>
                            {taskFile ? taskFile.name : "Choose task IDs file"}
                        </span>

                        <input
                            type="file"
                            accept=".xls,.xlsx"
                            onChange={(e) => setTaskFile(e.target.files[0])}
                        />
                    </label>

                    <button onClick={uploadTasks} className="upload-btn">
                        Upload Task IDs
                    </button>

                    {taskStatus && (
                        <div className="status-message">
                            <CheckCircle size={18} />
                            {taskStatus}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default Upload;