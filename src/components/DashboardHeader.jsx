import { useAuth } from "../context/AuthContext";
import "./DashboardHeader.css";

function DashboardHeader() {

    const { user } = useAuth();

    return (
        <div className="dashboard-header">

            <h2>Dashboard</h2>

            <div className="user-profile">
                <span>{user?.name}</span>
                <span>{user?.role}</span>
            </div>

        </div>
    );
}

export default DashboardHeader;