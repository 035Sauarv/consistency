import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    UploadCloud,
    PlayCircle,
    Download,
    FileSpreadsheet,
    Moon,
    Sun,
    User,
} from "lucide-react";
import API from "../services/api";
import "../styles/Dashboard.css";
import { useTheme } from "../context/ThemeContext";


function Dashboard() {
    const navigate = useNavigate();

    const [userName, setUserName] = useState("User");
    const [hasData, setHasData] = useState(false);
    const { darkMode, toggleTheme } = useTheme();


    useEffect(() => {
        checkUserData();
    }, []);

    const checkUserData = async () => {
        try {
            const res = await API.get("/selection/");
            if (res.data.success !== false) {
                setHasData(true);
            }
        } catch {
            setHasData(false);
        }

        try {
            const me = await API.get("/auth/me");
            setUserName(me.data?.user?.full_name || "User");
        } catch {
            setUserName("User");
        }
    };

    return (
        <div className="dashboard">
            <header className="topbar">
                <div>
                    <h1>Welcome back, {userName} 👋</h1>
                    <p>
                        Manage your task consistency checks securely.
                    </p>
                </div>

                <div className="topbar-actions">
                    <button
                        className="theme-btn"
                        onClick={toggleTheme}
                    >
                        {darkMode ? (
                            <Sun size={18} />
                        ) : (
                            <Moon size={18} />
                        )}
                    </button>

                    <div className="user-box">
                        <User size={18} />
                        <span>{userName}</span>
                    </div>
                </div>
            </header>

            {!hasData ? (
                <section className="start-card">
                    <h2>How to use Consistency Engine</h2>
                    <p>
                        Upload your client dump and task ID file to start checking
                        Enable, Disable, and Missing task mappings.
                    </p>

                    <div className="steps">
                        <div>
                            <span>1</span>
                            <h3>Upload Client Dump</h3>
                            <p>Upload dump file containing entity, unit, department and task data.</p>
                        </div>

                        <div>
                            <span>2</span>
                            <h3>Upload Task IDs</h3>
                            <p>Upload only those task IDs which need to be checked.</p>
                        </div>

                        <div>
                            <span>3</span>
                            <h3>Run Consistency</h3>
                            <p>Select filters and generate the report.</p>
                        </div>

                        <div>
                            <span>4</span>
                            <h3>Download Report</h3>
                            <p>Download Excel with Summary, Details, Missing, Disable and Enable sheets.</p>
                        </div>
                    </div>

                    <button onClick={() => navigate("/upload")} className="primary-btn">
                        <UploadCloud size={18} />
                        Upload Files
                    </button>
                </section>
            ) : (
                <>
                    <section className="stats-grid">
                        <div className="stat-card">
                            <FileSpreadsheet />
                            <p>Files Uploaded</p>
                            <h2>Ready</h2>
                        </div>

                        <div className="stat-card">
                            <PlayCircle />
                            <p>Consistency Run</p>
                            <h2>Available</h2>
                        </div>

                        <div className="stat-card">
                            <Download />
                            <p>Report</p>
                            <h2>Downloadable</h2>
                        </div>
                    </section>

                    <section className="action-panel">
                        <h2>Your files are ready</h2>
                        <p>
                            You can now run consistency checks and download the Excel report.
                        </p>

                        <div className="action-buttons">
                            <button onClick={() => navigate("/consistency")}>
                                <PlayCircle size={18} />
                                Run Consistency
                            </button>

                            <button onClick={() => navigate("/upload")} className="secondary">
                                <UploadCloud size={18} />
                                Replace Files
                            </button>
                        </div>
                    </section>
                </>
            )}
        </div>
    );
}

export default Dashboard;