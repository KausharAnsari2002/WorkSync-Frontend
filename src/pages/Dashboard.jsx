
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import "./Dashboard.css";

import Sidebar from "../components/Sidebar";
import DashboardHeader from "../components/DashboardHeader";
import StatsCards from "../components/StatsCards";
import RecentProjects from "../components/RecentProjects";
import RecentTasks from "../components/RecentTasks";
import ProjectChart from "../components/ProjectChart";
import TaskChart from "../components/TaskChart";

function Dashboard({ title }) {

    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    return (
        <div className="dashboard-layout">

            <Sidebar />

            <div className="dashboard-container">

                <DashboardHeader title={title} />

                <h3>Welcome, {user?.name}</h3>

                {/* Dashboard Statistics */}
                <StatsCards />

                
                <RecentProjects />
                <RecentTasks />
                <div className="dashboard-charts">
                  <ProjectChart />
                  <TaskChart />
                </div>

                {/* Logout Button */}
                <button
                    className="logout-btn"
                    onClick={handleLogout}
                >
                    Logout
                </button>

            </div>

        </div>
    );
}

export default Dashboard;
