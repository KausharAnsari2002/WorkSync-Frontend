
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import Sidebar from "../components/Sidebar";
import DashboardHeader from "../components/DashboardHeader";
import "./Projects.css";

const API_URL = "https://work-sync-backend-9e8z.vercel.app/api/projects";

function Projects() {

    const navigate = useNavigate();

    const { token, user, loading: authLoading } = useAuth();

    const isAdmin = user?.role === "admin";

    const [showForm, setShowForm] = useState(false);
    const [editingProjectId, setEditingProjectId] = useState(null);

    const [projects, setProjects] = useState([]);

    const [loadingProjects, setLoadingProjects] = useState(true);
    const [error, setError] = useState("");

    const [formData, setFormData] = useState({
        name: "",
        description: "",
        startDate: "",
        deadline: ""
    });

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");

    // Convert MongoDB project into frontend format
    const formatProject = (project) => {

        return {
            id: project._id,
            name: project.title,
            description: project.description,
            status: project.status,
            progress: typeof project.progress === "number"
                ? project.progress
                : null,
            startDate: project.startDate,
            deadline: project.deadline
        };

    };

    // Fetch Projects from MongoDB
    useEffect(() => {

        if (authLoading) {
            return;
        }

        const fetchProjects = async () => {

            if (!token) {
                setError("Please login to view projects.");
                setLoadingProjects(false);
                return;
            }

            try {

                setLoadingProjects(true);
                setError("");

                const endpoint = isAdmin
                    ? `${API_URL}/admin/all`
                    : API_URL;

                const response = await fetch(endpoint, {
                    method: "GET",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || "Failed to fetch projects"
                    );
                }

                const formattedProjects = (data.projects || []).map(
                    formatProject
                );

                setProjects(formattedProjects);

            } catch (error) {

                console.error("Fetch Projects Error:", error);
                setError(error.message || "Unable to load projects.");

            } finally {

                setLoadingProjects(false);

            }

        };

        fetchProjects();

    }, [token, user?.role, authLoading]);

    // Convert date into date input format
    const getDateInputValue = (dateValue) => {

        if (!dateValue) {
            return "";
        }

        const date = new Date(dateValue);

        if (Number.isNaN(date.getTime())) {
            return "";
        }

        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    };

    // Format deadline for displaying on cards
    const formatDeadline = (deadline) => {

        if (!deadline) {
            return "Not set";
        }

        const date = new Date(deadline);

        if (Number.isNaN(date.getTime())) {
            return deadline;
        }

        return date.toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });

    };

    // Handle Input Changes
    const handleChange = (e) => {

        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });

    };

    // Add or Update Project
    const handleSubmit = async (e) => {

        e.preventDefault();

        // Only Admin can create or update projects
        if (!isAdmin) {
            alert("You are not authorized to manage projects.");
            return;
        }

        try {

            if (editingProjectId !== null) {

                // Update Existing Project in MongoDB
                const response = await fetch(
                    `${API_URL}/admin/${editingProjectId}`,
                    {
                        method: "PUT",
                        headers: {
                            "Content-Type": "application/json",
                            Authorization: `Bearer ${token}`
                        },
                        body: JSON.stringify({
                            title: formData.name,
                            description: formData.description,
                            startDate: formData.startDate,
                            deadline: formData.deadline
                        })
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || "Project update failed"
                    );
                }

                const updatedProject = formatProject(data.project);

                setProjects((currentProjects) =>
                    currentProjects.map((project) =>
                        project.id === editingProjectId
                            ? updatedProject
                            : project
                    )
                );

                alert("Project updated successfully!");

            } else {

                // Create New Project in MongoDB
                const response = await fetch(API_URL, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        title: formData.name,
                        description: formData.description,
                        startDate: formData.startDate,
                        deadline: formData.deadline
                    })
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || "Project creation failed"
                    );
                }

                const newProject = formatProject(data.project);

                setProjects((currentProjects) => [
                    newProject,
                    ...currentProjects
                ]);

                alert("Project created successfully!");

            }

            setFormData({
                name: "",
                description: "",
                startDate: "",
                deadline: ""
            });

            setEditingProjectId(null);
            setShowForm(false);

        } catch (error) {

            console.error("Project Error:", error);
            alert(error.message);

        }

    };

    // Edit Project
    const handleEdit = (project) => {

        if (!isAdmin) {
            return;
        }

        setFormData({
            name: project.name,
            description: project.description,
            startDate: getDateInputValue(project.startDate),
            deadline: getDateInputValue(project.deadline)
        });

        setEditingProjectId(project.id);
        setShowForm(true);

    };

    // Cancel Form
    const handleCancel = () => {

        setFormData({
            name: "",
            description: "",
            startDate: "",
            deadline: ""
        });

        setEditingProjectId(null);
        setShowForm(false);

    };

    // Delete Project from MongoDB
    const handleDelete = async (projectId) => {

        // Only Admin can delete projects
        if (!isAdmin) {
            alert("You are not authorized to delete projects.");
            return;
        }

        const confirmDelete = window.confirm(
            "Are you sure you want to delete this project?"
        );

        if (!confirmDelete) {
            return;
        }

        try {

            const response = await fetch(
                `${API_URL}/admin/${projectId}`,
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
                    data.message || "Project deletion failed"
                );
            }

            setProjects((currentProjects) =>
                currentProjects.filter(
                    (project) => project.id !== projectId
                )
            );

            if (editingProjectId === projectId) {
                handleCancel();
            }

            alert("Project deleted successfully!");

        } catch (error) {

            console.error("Delete Project Error:", error);
            alert(error.message);

        }

    };

    // Search and Filter Projects
    const filteredProjects = projects.filter((project) => {

        const matchesSearch = project.name
            .toLowerCase()
            .includes(search.toLowerCase());

        const matchesStatus =
            statusFilter === "All" ||
            project.status === statusFilter;

        return matchesSearch && matchesStatus;

    });

    return (

        <div className="dashboard-layout">

            <Sidebar />

            <div className="dashboard-container">

                <DashboardHeader title="Projects" />

                <div className="projects-container">

                    <div className="projects-content">

                        {/* Projects Heading */}
                        <div className="projects-heading">

                            <div>
                                <h1>Projects Management</h1>

                                <p>
                                    Manage and track all your projects here.
                                </p>
                            </div>

                            {/* Add Project - Admin Only */}
                            {isAdmin && (

                                <button
                                    className="add-project-btn"
                                    onClick={() => {
                                        setFormData({
                                            name: "",
                                            description: "",
                                            startDate: "",
                                            deadline: ""
                                        });

                                        setEditingProjectId(null);
                                        setShowForm(true);
                                    }}
                                >
                                    + Add New Project
                                </button>

                            )}

                        </div>

                        {/* Search and Filter */}
                        <div className="projects-controls">

                            <input
                                type="text"
                                placeholder="Search projects..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />

                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                            >
                                <option value="All">All Projects</option>
                                <option value="In Progress">In Progress</option>
                                <option value="Completed">Completed</option>
                                <option value="Pending">Pending</option>
                            </select>

                        </div>

                        {/* Add / Edit Project Form - Admin Only */}
                        {isAdmin && showForm && (

                            <div className="project-form">

                                <h2>
                                    {editingProjectId !== null
                                        ? "Edit Project"
                                        : "Create New Project"}
                                </h2>

                                <form onSubmit={handleSubmit}>

                                    <input
                                        type="text"
                                        name="name"
                                        placeholder="Project Name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        required
                                    />

                                    <textarea
                                        name="description"
                                        placeholder="Project Description"
                                        value={formData.description}
                                        onChange={handleChange}
                                        required
                                    ></textarea>

                                    <label>Project Start Date</label>

                                    <input
                                        type="date"
                                        name="startDate"
                                        value={formData.startDate}
                                        onChange={handleChange}
                                        required
                                    />

                                    <label>Project Deadline</label>

                                    <input
                                        type="date"
                                        name="deadline"
                                        value={formData.deadline}
                                        onChange={handleChange}
                                        min={formData.startDate || undefined}
                                        required
                                    />

                                    <div className="project-form-buttons">

                                        <button type="submit">
                                            {editingProjectId !== null
                                                ? "Update Project"
                                                : "Create Project"}
                                        </button>

                                        <button
                                            type="button"
                                            onClick={handleCancel}
                                        >
                                            Cancel
                                        </button>

                                    </div>

                                </form>

                            </div>

                        )}

                        {/* Loading and Error Messages */}
                        {loadingProjects && (
                            <p>Loading projects...</p>
                        )}

                        {!loadingProjects && error && (
                            <p className="no-projects">
                                {error}
                            </p>
                        )}

                        {/* Project Cards */}
                        {!loadingProjects && !error && (

                            <div className="projects-grid">

                                {filteredProjects.length > 0 ? (

                                    filteredProjects.map((project) => (

                                        <div
                                            className="project-card"
                                            key={project.id}
                                        >

                                            <div className="project-card-header">

                                                <h2>{project.name}</h2>

                                                <span className={`project-status ${project.status.toLowerCase().replace(" ", "-")}`}>
                                                    {project.status}
                                                </span>

                                            </div>

                                            <p className="project-description">
                                                {project.description}
                                            </p>

                                            {/* Project Progress */}
                                            {project.progress !== null && (

                                                <>
                                                    <div className="project-progress-info">

                                                        <span>Progress</span>
                                                        <strong>
                                                            {project.progress}%
                                                        </strong>

                                                    </div>

                                                    <div className="project-progress-bar">

                                                        <div
                                                            className="project-progress-fill"
                                                            style={{
                                                                width: `${project.progress}%`
                                                            }}
                                                        ></div>

                                                    </div>
                                                </>

                                            )}

                                            {project.progress === null && (
                                                <p className="project-description">
                                                    Progress tracking is not configured yet.
                                                </p>
                                            )}

                                            {/* Project Footer */}
                                            <div className="project-card-footer">

                                                <span>
                                                    Deadline: {formatDeadline(project.deadline)}
                                                </span>

                                                <div className="project-card-actions">

                                                    {/* View Details - All Users */}
                                                    <button
                                                        className="view-project-btn"
                                                        onClick={() => navigate(
                                                            `/projects/${project.id}`,
                                                            {
                                                                state: { project }
                                                            }
                                                        )}
                                                    >
                                                        View Details
                                                    </button>

                                                    {/* Edit and Delete - Admin Only */}
                                                    {isAdmin && (

                                                        <>
                                                            <button
                                                                className="edit-project-btn"
                                                                onClick={() => handleEdit(project)}
                                                            >
                                                                Edit
                                                            </button>

                                                            <button
                                                                className="delete-project-btn"
                                                                onClick={() => handleDelete(project.id)}
                                                            >
                                                                Delete
                                                            </button>
                                                        </>

                                                    )}

                                                </div>

                                            </div>

                                        </div>

                                    ))

                                ) : (

                                    <p className="no-projects">
                                        No projects found.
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

export default Projects;
