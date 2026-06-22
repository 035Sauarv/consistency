import Sidebar from "./Sidebar";
import "../styles/Layout.css";

function Layout({ children }) {
    return (
        <div className="app-layout">
            <Sidebar />

            <main className="layout-content">
                {children}
            </main>
        </div>
    );
}

export default Layout;