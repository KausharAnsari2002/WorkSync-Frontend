
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Sidebar.css";

function Sidebar() {

    const { user } = useAuth();

    const dashboardPath = user?.role === "admin"
        ? "/admin/dashboard"
        : "/employee/dashboard";

    return (
        <div className="sidebar">

            <h2>WorkSync</h2>

            <nav>
                <ul>
                    <li>
                        <Link to={dashboardPath}>Dashboard</Link>
                    </li>

                    <li>
                        <Link to="/projects">Projects</Link>
                    </li>

                    <li>
                        <Link to="/tasks">Tasks</Link>
                    </li>
                </ul>
            </nav>

        </div>
    );
}

export default Sidebar;
