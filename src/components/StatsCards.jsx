
import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import "./StatsCards.css";

function DashboardStats() {

    const { token, user } = useAuth();

    const [stats, setStats] = useState([]);

    useEffect(() => {

        if (!token || !user) return;

        const fetchStats = async () => {

            try {

                // EMPLOYEE DASHBOARD
                if (user.role === "employee") {

                    const response = await fetch(
                        "https://work-sync-backend-9e8z.vercel.app/api/tasks/my-tasks",
                        {
                            headers: {
                                Authorization: `Bearer ${token}`
                            }
                        }
                    );

                    const data = await response.json();

                    if (!response.ok) {
                        throw new Error(data.message || "Failed to fetch tasks");
                    }

                    const tasks = data.tasks || [];

                    const completedTasks = tasks.filter(
                        task => task.status === "Completed"
                    ).length;

                    const pendingTasks = tasks.filter(
                        task => task.status === "Pending"
                    ).length;

                    const totalProjects = new Set(
                        tasks
                            .filter(task => task.project)
                            .map(task =>
                                typeof task.project === "object"
                                    ? task.project._id
                                    : task.project
                            )
                    ).size;

                    setStats([
                        {
                            title: "My Projects",
                            value: totalProjects,
                            icon: "📁"
                        },
                        {
                            title: "Completed Tasks",
                            value: completedTasks,
                            icon: "✅"
                        },
                        {
                            title: "Pending Tasks",
                            value: pendingTasks,
                            icon: "⏳"
                        }
                    ]);

                }

                // ADMIN DASHBOARD
                else if (user.role === "admin") {

                    const headers = {
                        Authorization: `Bearer ${token}`
                    };

                    const [taskResponse, projectResponse, employeeResponse] =
                        await Promise.all([

                            fetch(
                               
                                { headers }
                            ),

                            fetch(
                                "https://work-sync-backend-9e8z.vercel.app/api/projects/admin/all",
                                { headers }
                            ),

                            fetch(
                                "https://work-sync-backend-9e8z.vercel.app/api/users/employees",
                                { headers }
                            )

                        ]);

                    const taskData = await taskResponse.json();
                    const projectData = await projectResponse.json();
                    const employeeData = await employeeResponse.json();

                    if (!taskResponse.ok) {
                        throw new Error(taskData.message || "Failed to fetch task statistics");
                    }

                    if (!projectResponse.ok) {
                        throw new Error(projectData.message || "Failed to fetch projects");
                    }

                    if (!employeeResponse.ok) {
                        throw new Error(employeeData.message || "Failed to fetch employees");
                    }

                    setStats([
                        {
                            title: "Total Employees",
                            value: employeeData.count,
                            icon: "👥"
                        },
                        {
                            title: "Total Projects",
                            value: projectData.count,
                            icon: "📁"
                        },
                        {
                            title: "Completed Tasks",
                            value: taskData.completedTasks,
                            icon: "✅"
                        },
                        {
                            title: "Pending Tasks",
                            value: taskData.pendingTasks,
                            icon: "⏳"
                        }
                    ]);

                }

            } catch (error) {

                console.error("Dashboard Stats Error:", error);

            }

        };

        fetchStats();

    }, [token, user]);

    return (

        <div className="dashboard-stats">

            {stats.map((item, index) => (

                <div className="stat-card" key={index}>

                    <div className="stat-icon">
                        {item.icon}
                    </div>

                    <h3>{item.title}</h3>

                    <h2>{item.value ?? 0}</h2>

                </div>

            ))}

        </div>

    );
}

export default DashboardStats;
