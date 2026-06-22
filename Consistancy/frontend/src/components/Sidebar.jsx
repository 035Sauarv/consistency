import { NavLink, useNavigate } from "react-router-dom";
import {
    LayoutDashboard,
    UploadCloud,
    PlayCircle,
    Users,
    LogOut,
    Network,
    CreditCard
} from "lucide-react";
import "../styles/Sidebar.css";

function Sidebar() {
    const navigate = useNavigate();

    const logout = () => {
        localStorage.removeItem("token");
        navigate("/");
    };

    return (
        <aside className="sidebar">
            <div className="sidebar-logo">
                <Network size={30} />
                <span>Task Governance</span>
            </div>

            <nav>
                <NavLink to="/dashboard">
                    <LayoutDashboard size={18} />
                    Dashboard
                </NavLink>

                <NavLink to="/upload">
                    <UploadCloud size={18} />
                    Upload Files
                </NavLink>

                <NavLink to="/consistency">
                    <PlayCircle size={18} />
                    Run Consistency
                </NavLink>

                <NavLink to="/user-mapping">
                    <Users size={18} />
                    User Mapping
                </NavLink>

                <NavLink to="/subscription">
                    <CreditCard size={18} />
                    Subscription
                </NavLink>
            </nav>

            <button className="logout-btn" onClick={logout}>
                <LogOut size={18} />
                Logout
            </button>
        </aside>
    );
}

export default Sidebar;