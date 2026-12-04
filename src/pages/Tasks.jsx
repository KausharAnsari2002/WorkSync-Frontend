
import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";

import Sidebar from "../components/Sidebar";
import DashboardHeader from "../components/DashboardHeader";
import "./Tasks.css";
import { Link } from "react-router-dom";

const TASK_API_URL = "https://work-sync-backend-9e8z.vercel.app/api/tasks";

const PROJECT_API_URL = "https://work-sync-backend-9e8z.vercel.app/api/projects";

const USER_API_URL = "https://work-sync-backend-9e8z.vercel.app/api/users";

function Tasks() {

    const { token, user, loading: authLoading } = useAuth();

    const [projects, setProjects] = useState([]);
    const [selectedProjectId, setSelectedProjectId] = useState("");

    const [tasks, setTasks] = useState([]);
    const [employees, setEmployees] = useState([]);

    const [loadingTasks, setLoadingTasks] = useState(true);
    const [employeesLoading, setEmployeesLoading] = useState(false);
    const [employeeError, setEmployeeError] = useState("");
    const [error, setError] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const [editingTaskId, setEditingTaskId] = useState(null);
    const [deletingTaskId, setDeletingTaskId] = useState(null);

    const [assigningTaskId, setAssigningTaskId] = useState(null);
    const [updatingStatusTaskId, setUpdatingStatusTaskId] = useState(null);

    const [assignmentSelections, setAssignmentSelections] = useState({});
    const [tasksRefreshKey, setTasksRefreshKey] = useState(0);

    const [formData, setFormData] = useState({
        title: "",
        description: "",
        projectId: "",
        dueDate: ""
    });

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");

    // Fetch Admin Projects
    useEffect(() => {

        if (authLoading || !token || user?.role !== "admin") {
            return;
        }

        let isMounted = true;

        const fetchProjects = async () => {

            try {

                setError("");

                const response = await fetch(
                    `${PROJECT_API_URL}/admin/all`,
                    {
                        method: "GET",
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || "Failed to fetch projects"
                    );
                }

                if (!isMounted) return;

                setProjects(data.projects || []);

                if (data.projects?.length > 0) {
                    setSelectedProjectId(data.projects[0]._id);
                } else {
                    setTasks([]);
                    setLoadingTasks(false);
                }

            } catch (error) {

                console.error("Fetch Projects Error:", error);

                if (isMounted) {
                    setError(error.message);
                    setLoadingTasks(false);
                }

            }

        };

        fetchProjects();

        return () => {
            isMounted = false;
        };

    }, [token, user?.role, authLoading]);

    // Fetch Employees from MongoDB
    useEffect(() => {

        if (authLoading || !token || user?.role !== "admin") {
            return;
        }

        let isMounted = true;

        const fetchEmployees = async () => {

            try {

                setEmployeesLoading(true);
                setEmployeeError("");

                const response = await fetch(
                    `${USER_API_URL}/employees`,
                    {
                        method: "GET",
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || "Failed to fetch employees"
                    );
                }

                if (isMounted) {
                    setEmployees(data.employees || []);
                }

            } catch (error) {

                console.error("Fetch Employees Error:", error);

                if (isMounted) {
                    setEmployeeError(error.message);
                }

            } finally {

                if (isMounted) {
                    setEmployeesLoading(false);
                }

            }

        };

        fetchEmployees();

        return () => {
            isMounted = false;
        };

    }, [token, user?.role, authLoading]);

    // Fetch Tasks from MongoDB
    useEffect(() => {

        if (authLoading || !token) {
            return;
        }

        if (user?.role === "admin" && !selectedProjectId) {
            setTasks([]);
            setLoadingTasks(false);
            return;
        }

        let isMounted = true;

        const fetchTasks = async () => {

            try {

                setLoadingTasks(true);
                setError("");

                const endpoint = user?.role === "admin"
                    ? `${TASK_API_URL}/project/${selectedProjectId}`
                    : `${TASK_API_URL}/my-tasks`;

                const response = await fetch(endpoint, {
                    method: "GET",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || "Failed to fetch tasks"
                    );
                }

                const formattedTasks = (data.tasks || []).map(
                    (task) => ({
                        id: task._id,
                        title: task.title,
                        description: task.description,
                        projectId: task.project?._id || task.project,
                        project: task.project?.title || "Project not available",
                        assignedTo: task.assignedTo?.name || "Not Assigned",
                        assignedToId: task.assignedTo?._id || task.assignedTo || "",
                        status: task.status,
                        dueDate: task.dueDate
                    })
                );

                if (isMounted) {
                    setTasks(formattedTasks);
                }

            } catch (error) {

                console.error("Fetch Tasks Error:", error);

                if (isMounted) {
                    setError(error.message);
                }

            } finally {

                if (isMounted) {
                    setLoadingTasks(false);
                }

            }

        };

        fetchTasks();

        return () => {
            isMounted = false;
        };

    }, [
        token,
        user?.role,
        authLoading,
        selectedProjectId,
        tasksRefreshKey
    ]);

    // Handle Input Changes
    const handleChange = (e) => {

        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });

    };

    // Open Create Task Form
    const handleOpenForm = () => {

        setFormData({
            title: "",
            description: "",
            projectId: selectedProjectId,
            dueDate: ""
        });

        setEditingTaskId(null);
        setShowForm(true);

    };

    // Open Edit Task Form
    const handleEditTask = (task) => {

        setFormData({
            title: task.title,
            description: task.description,
            projectId: task.projectId,
            dueDate: task.dueDate
                ? new Date(task.dueDate).toISOString().split("T")[0]
                : ""
        });

        setEditingTaskId(task.id);
        setShowForm(true);

    };

    // Create or Update Task in MongoDB
    const handleSubmit = async (e) => {

        e.preventDefault();

        try {

            setSubmitting(true);

            const isEditing = Boolean(editingTaskId);

            const endpoint = isEditing
                ? `${TASK_API_URL}/${editingTaskId}`
                : TASK_API_URL;

            const response = await fetch(endpoint, {

                method: isEditing ? "PUT" : "POST",

                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },

                body: JSON.stringify({
                    title: formData.title,
                    description: formData.description,
                    projectId: formData.projectId,
                    dueDate: formData.dueDate
                })

            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Task operation failed"
                );
            }

            setSelectedProjectId(formData.projectId);
            setTasksRefreshKey((previous) => previous + 1);

            setFormData({
                title: "",
                description: "",
                projectId: "",
                dueDate: ""
            });

            setEditingTaskId(null);
            setShowForm(false);

            alert(
                isEditing
                    ? "Task updated successfully!"
                    : "Task created successfully!"
            );

        } catch (error) {

            console.error("Task Operation Error:", error);
            alert(error.message);

        } finally {

            setSubmitting(false);

        }

    };

    // Delete Task from MongoDB
    const handleDeleteTask = async (taskId) => {

        const confirmDelete = window.confirm(
            "Are you sure you want to delete this task?"
        );

        if (!confirmDelete) {
            return;
        }

        try {

            setDeletingTaskId(taskId);

            const response = await fetch(
                `${TASK_API_URL}/${taskId}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Task deletion failed"
                );
            }

            setTasksRefreshKey((previous) => previous + 1);

            alert("Task deleted successfully!");

        } catch (error) {

            console.error("Delete Task Error:", error);
            alert(error.message);

        } finally {

            setDeletingTaskId(null);

        }

    };

    // Assign Task to Employee
    const handleAssignTask = async (task) => {

        const employeeId =
            assignmentSelections[task.id] || task.assignedToId;

        if (!employeeId) {
            alert("Please select an employee first.");
            return;
        }

        try {

            setAssigningTaskId(task.id);

            const response = await fetch(
                `${TASK_API_URL}/${task.id}/assign`,
                {
                    method: "PUT",

                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },

                    body: JSON.stringify({
                        employeeId
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Task assignment failed"
                );
            }

            const selectedEmployee = employees.find(
                (employee) => employee._id === employeeId
            );

            setTasks((currentTasks) =>
                currentTasks.map((currentTask) =>
                    currentTask.id === task.id
                        ? {
                            ...currentTask,
                            assignedTo: selectedEmployee?.name || "Assigned",
                            assignedToId: employeeId
                        }
                        : currentTask
                )
            );

            alert("Task assigned successfully!");

        } catch (error) {

            console.error("Assign Task Error:", error);
            alert(error.message);

        } finally {

            setAssigningTaskId(null);

        }

    };

    // Update Task Status in MongoDB
    const handleStatusChange = async (taskId, newStatus) => {

        const currentTask = tasks.find(
            (task) => task.id === taskId
        );

        if (!currentTask || currentTask.status === newStatus) {
            return;
        }

        try {

            setUpdatingStatusTaskId(taskId);

            const endpoint = user?.role === "employee"
                ? `${TASK_API_URL}/my-tasks/${taskId}/status`
                : `${TASK_API_URL}/${taskId}`;

            const response = await fetch(endpoint, {
                method: "PUT",

                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },

                body: JSON.stringify({
                    status: newStatus
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Task status update failed"
                );
            }

            setTasks((currentTasks) =>
                currentTasks.map((task) =>
                    task.id === taskId
                        ? {
                            ...task,
                            status: data.task?.status || newStatus
                        }
                        : task
                )
            );

            alert("Task status updated successfully!");

        } catch (error) {

            console.error("Update Task Status Error:", error);
            alert(error.message);

        } finally {

            setUpdatingStatusTaskId(null);

        }

    };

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

    // Search and Filter Tasks
    const filteredTasks = tasks.filter((task) => {

        const matchesSearch =
            String(task.title || "")
                .toLowerCase()
                .includes(search.toLowerCase()) ||

            String(task.description || "")
                .toLowerCase()
                .includes(search.toLowerCase());

        const matchesStatus =
            statusFilter === "All" ||
            String(task.status || "").trim().toLowerCase() ===
            statusFilter.trim().toLowerCase();

        return matchesSearch && matchesStatus;

    });

    return (

        <div className="dashboard-layout">

            <Sidebar />

            <div className="dashboard-container">

                <DashboardHeader title="Tasks" />

                <div className="tasks-container">

                    <div className="tasks-content">

                        {/* Tasks Heading */}
                        <div className="tasks-heading">

                            <div>

                                <h1>Task Management</h1>

                                <p>
                                    Manage and track all your tasks here.
                                </p>

                            </div>

                            {user?.role === "admin" && (

                                <button
                                    className="add-task-btn"
                                    onClick={handleOpenForm}
                                    disabled={projects.length === 0}
                                >
                                    + Add New Task
                                </button>

                            )}

                        </div>

                        {/* Admin Project Selection */}
                        {user?.role === "admin" && (

                            <div className="tasks-project-selection">

                                <label>Select Project</label>

                                <select
                                    value={selectedProjectId}
                                    onChange={(e) =>
                                        setSelectedProjectId(e.target.value)
                                    }
                                >

                                    <option value="">
                                        Select a project
                                    </option>

                                    {projects.map((project) => (

                                        <option
                                            key={project._id}
                                            value={project._id}
                                        >
                                            {project.title}
                                        </option>

                                    ))}

                                </select>

                            </div>

                        )}

                        {user?.role === "employee" && (

                            <h3 className="my-tasks-heading">
                                My Assigned Tasks
                            </h3>

                        )}

                        {/* Search and Filter */}
                        <div className="tasks-controls">

                            <input
                                type="text"
                                placeholder="Search tasks..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />

                            <select
                                value={statusFilter}
                                onChange={(e) =>
                                    setStatusFilter(e.target.value)
                                }
                            >

                                <option value="All">All Tasks</option>
                                <option value="Pending">Pending</option>
                                <option value="In Progress">In Progress</option>
                                <option value="Completed">Completed</option>

                            </select>

                        </div>

                        {/* Employee Fetching Error */}
                        {employeeError && user?.role === "admin" && (

                            <p className="no-tasks">
                                {employeeError}
                            </p>

                        )}

                        {/* Create or Edit Task Form */}
                        {showForm && user?.role === "admin" && (

                            <div className="task-form">

                                <h2>
                                    {editingTaskId ? "Edit Task" : "Create New Task"}
                                </h2>

                                <form onSubmit={handleSubmit}>

                                    <input
                                        type="text"
                                        name="title"
                                        placeholder="Task Title"
                                        value={formData.title}
                                        onChange={handleChange}
                                        required
                                    />

                                    <textarea
                                        name="description"
                                        placeholder="Task Description"
                                        value={formData.description}
                                        onChange={handleChange}
                                        required
                                    ></textarea>

                                    <label>Select Project</label>

                                    <select
                                        name="projectId"
                                        value={formData.projectId}
                                        onChange={handleChange}
                                        required
                                    >

                                        <option value="">
                                            Select Project
                                        </option>

                                        {projects.map((project) => (

                                            <option
                                                key={project._id}
                                                value={project._id}
                                            >
                                                {project.title}
                                            </option>

                                        ))}

                                    </select>

                                    <label>Task Due Date</label>

                                    <input
                                        type="date"
                                        name="dueDate"
                                        value={formData.dueDate}
                                        onChange={handleChange}
                                        required
                                    />

                                    <div className="task-form-buttons">

                                        <button
                                            type="submit"
                                            disabled={submitting}
                                        >
                                            {submitting
                                                ? "Saving..."
                                                : editingTaskId
                                                    ? "Update Task"
                                                    : "Create Task"}
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => {
                                                setShowForm(false);
                                                setEditingTaskId(null);
                                            }}
                                            disabled={submitting}
                                        >
                                            Cancel
                                        </button>

                                    </div>

                                </form>

                            </div>

                        )}

                        {/* Loading */}
                        {loadingTasks && (
                            <p>Loading tasks...</p>
                        )}

                        {/* Error */}
                        {!loadingTasks && error && (
                            <p className="no-tasks">
                                {error}
                            </p>
                        )}

                        {/* No Admin Projects */}
                        {!loadingTasks &&
                            !error &&
                            user?.role === "admin" &&
                            projects.length === 0 && (

                                <p className="no-tasks">
                                    No projects available. Create a project first.
                                </p>

                            )}

                        {/* No Employees */}
                        {!employeesLoading &&
                            !employeeError &&
                            user?.role === "admin" &&
                            employees.length === 0 && (

                                <p className="no-tasks">
                                    No employees found. Register an employee before assigning tasks.
                                </p>

                            )}

                        {/* Task Cards */}
                        {!loadingTasks && !error && (

                            <div className="tasks-grid">

                                {filteredTasks.length > 0 ? (

                                    filteredTasks.map((task) => (

                                        <div
                                            className="task-card"
                                            key={task.id}
                                        >

                                            <div className="task-card-header">

                                                <h2>{task.title}</h2>

                                                <span className={`task-status ${String(task.status || "").toLowerCase().replace(" ", "-")}`}>
                                                    {task.status}
                                                </span>

                                            </div>

                                            <p className="task-description">
                                                {task.description}
                                            </p>

                                            <div className="task-info">

                                                <p>
                                                    <strong>Project:</strong>{" "}
                                                    {task.project}
                                                </p>

                                                <p>
                                                    <strong>Assigned To:</strong>{" "}
                                                    {task.assignedTo}
                                                </p>

                                            </div>

                                            {/* Admin Employee Assignment */}
                                            {user?.role === "admin" && (

                                                <div className="task-assignment-controls">

                                                    <select
                                                        value={
                                                            assignmentSelections[task.id]
                                                            ?? task.assignedToId
                                                            ?? ""
                                                        }
                                                        onChange={(e) =>
                                                            setAssignmentSelections(
                                                                (current) => ({
                                                                    ...current,
                                                                    [task.id]: e.target.value
                                                                })
                                                            )
                                                        }
                                                        disabled={employeesLoading || employees.length === 0}
                                                    >

                                                        <option value="">
                                                            Select Employee
                                                        </option>

                                                        {employees.map((employee) => (

                                                            <option
                                                                key={employee._id}
                                                                value={employee._id}
                                                            >
                                                                {employee.name} ({employee.email})
                                                            </option>

                                                        ))}

                                                    </select>

                                                    <button
                                                        className="assign-task-btn"
                                                        onClick={() => handleAssignTask(task)}
                                                        disabled={
                                                            assigningTaskId === task.id ||
                                                            employeesLoading ||
                                                            employees.length === 0
                                                        }
                                                    >
                                                        {assigningTaskId === task.id
                                                            ? "Assigning..."
                                                            : "Assign Task"}
                                                    </button>

                                                </div>

                                            )}

                                            {/* Task Status Management */}
                                            <div className="task-status-control">

                                                <label htmlFor={`task-status-${task.id}`}>
                                                    Update Status
                                                </label>

                                                <select
                                                    id={`task-status-${task.id}`}
                                                    value={task.status}
                                                    onChange={(e) =>
                                                        handleStatusChange(
                                                            task.id,
                                                            e.target.value
                                                        )
                                                    }
                                                    disabled={
                                                        updatingStatusTaskId === task.id
                                                    }
                                                >

                                                    <option value="Pending">
                                                        Pending
                                                    </option>

                                                    <option value="In Progress">
                                                        In Progress
                                                    </option>

                                                    <option value="Completed">
                                                        Completed
                                                    </option>

                                                </select>

                                                {updatingStatusTaskId === task.id && (
                                                    <span>
                                                        Updating...
                                                    </span>
                                                )}

                                            </div>

                                            {/* Task Card Footer */}
                                            <div className="task-card-footer">

                                                <span>
                                                    Due Date: {formatDate(task.dueDate)}
                                                </span>

                                                <Link
                                                    to={`/tasks/${task.id}`}
                                                    className="view-task-btn"
                                                >
                                                    View Details
                                                </Link>

                                                {user?.role === "admin" && (
                                                    <button
                                                        className="edit-task-btn"
                                                        onClick={() => handleEditTask(task)}
                                                    >
                                                        Edit Task
                                                    </button>
                                                )}

                                                {/* Delete Task Button */}
                                                {user?.role === "admin" && (
                                                    <button
                                                        className="delete-task-btn"
                                                        onClick={() => handleDeleteTask(task.id)}
                                                        disabled={deletingTaskId === task.id}
                                                    >
                                                        {deletingTaskId === task.id
                                                            ? "Deleting..."
                                                            : "Delete Task"}
                                                    </button>
                                                )}

                                            </div>

                                        </div>

                                    ))

                                ) : (

                                    <p className="no-tasks">
                                        No tasks found.
                                    </p>

                                )}

                            </div>

                        )}

                    </div>

                </div>

            </div>

        </div>

    );

}

export default Tasks;
