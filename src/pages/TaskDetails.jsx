
import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import Sidebar from "../components/Sidebar";
import DashboardHeader from "../components/DashboardHeader";
import "./TaskDetails.css";

const TASK_API_URL = "https://work-sync-backend-9e8z.vercel.app/api/tasks";

function TaskDetails() {

    const navigate = useNavigate();
    const { id } = useParams();

    const { token, user, loading: authLoading } = useAuth();

    const [task, setTask] = useState(null);
    const [loadingTask, setLoadingTask] = useState(true);
    const [error, setError] = useState("");

    // Fetch Task Details from MongoDB
    useEffect(() => {

        if (authLoading) {
            return;
        }

        if (!token) {
            setError("Please login to view task details.");
            setLoadingTask(false);
            return;
        }

        let isMounted = true;

        const fetchTaskDetails = async () => {

            try {

                setLoadingTask(true);
                setError("");

                const endpoint = user?.role === "employee"
                    ? `${TASK_API_URL}/my-tasks/${id}`
                    : `${TASK_API_URL}/${id}`;

                const response = await fetch(endpoint, {
                    method: "GET",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || "Failed to fetch task details"
                    );
                }

                const taskData = data.task;

                if (isMounted) {

                    setTask({
                        id: taskData._id,
                        title: taskData.title,
                        description: taskData.description,
                        project: taskData.project?.title || "Not available",
                        assignedTo: taskData.assignedTo?.name || "Not Assigned",
                        assignedEmail: taskData.assignedTo?.email || "",
                        status: taskData.status,
                        dueDate: taskData.dueDate
                    });

                }

            } catch (error) {

                console.error("Task Details Error:", error);

                if (isMounted) {
                    setError(error.message);
                }

            } finally {

                if (isMounted) {
                    setLoadingTask(false);
                }

            }

        };

        fetchTaskDetails();

        return () => {
            isMounted = false;
        };

    }, [id, token, user?.role, authLoading]);

    // Format Due Date
    const formatDate = (dateValue) => {

        if (!dateValue) {
            return "Not available";
        }

        const date = new Date(dateValue);

        if (Number.isNaN(date.getTime())) {
            return "Not available";
        }

        return date.toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });

    };

    return (

        <div className="dashboard-layout">

            <Sidebar />

            <div className="dashboard-container">

                <DashboardHeader title="Task Details" />

                <div className="task-details-container">

                    <button
                        className="back-task-btn"
                        onClick={() => navigate("/tasks")}
                    >
                        ← Back to Tasks
                    </button>

                    {/* Loading */}
                    {loadingTask && (
                        <p>Loading task details...</p>
                    )}

                    {/* Error */}
                    {!loadingTask && error && (

                        <div className="task-details-card">
                            <h2>{error}</h2>
                        </div>

                    )}

                    {/* Task Details */}
                    {!loadingTask && !error && task && (

                        <div className="task-details-card">

                            <div className="task-details-header">

                                <h1>{task.title}</h1>

                                <span className={`task-status ${task.status.toLowerCase().replace(" ", "-")}`}>
                                    {task.status}
                                </span>

                            </div>

                            {/* Description */}
                            <div className="task-details-section">

                                <h3>Task Description</h3>

                                <p>{task.description}</p>

                            </div>

                            {/* Project */}
                            <div className="task-details-section">

                                <h3>Related Project</h3>

                                <p>{task.project}</p>

                            </div>

                            {/* Assigned Employee */}
                            <div className="task-details-section">

                                <h3>Assigned Employee</h3>

                                <p>{task.assignedTo}</p>

                                {task.assignedEmail && (
                                    <p>{task.assignedEmail}</p>
                                )}

                            </div>

                            {/* Status */}
                            <div className="task-details-section">

                                <h3>Task Status</h3>

                                <p>{task.status}</p>

                            </div>

                            {/* Due Date */}
                            <div className="task-details-section">

                                <h3>Task Due Date</h3>

                                <p>{formatDate(task.dueDate)}</p>

                            </div>

                        </div>

                    )}

                </div>

            </div>

        </div>

    );

}

export default TaskDetails;
