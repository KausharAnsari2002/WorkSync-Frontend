
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import Sidebar from "../components/Sidebar";
import DashboardHeader from "../components/DashboardHeader";
import "./ProjectDetails.css";

const API_URL = "https://work-sync-backend-9e8z.vercel.app/api/projects";

function ProjectDetails() {

    const navigate = useNavigate();
    const { id } = useParams();

    const { token, user, loading: authLoading } = useAuth();

    const [project, setProject] = useState(null);
    const [loadingProject, setLoadingProject] = useState(true);
    const [error, setError] = useState("");

    // Fetch Single Project from MongoDB
    useEffect(() => {

        if (authLoading) {
            return;
        }

        const fetchProject = async () => {

            if (!token) {
                setError("Please login to view project details.");
                setLoadingProject(false);
                return;
            }

            try {

                setLoadingProject(true);
                setError("");

                // Admin and Employee API
                const endpoint = user?.role === "admin"
                    ? `${API_URL}/admin/${id}`
                    : `${API_URL}/${id}`;

                const response = await fetch(endpoint, {
                    method: "GET",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || "Failed to fetch project details"
                    );
                }

                const projectData = data.project;

                // Convert backend data into frontend format
                setProject({
                    id: projectData._id,
                    name: projectData.title,
                    description: projectData.description,
                    startDate: projectData.startDate,
                    deadline: projectData.deadline,
                    status: projectData.status,
                    assignedTo: projectData.assignedTo,
                    createdBy: projectData.createdBy
                });

            } catch (error) {

                console.error("Project Details Error:", error);

                setError(
                    error.message || "Unable to load project details."
                );

            } finally {

                setLoadingProject(false);

            }

        };

        fetchProject();

    }, [id, token, user?.role, authLoading]);

    // Format Dates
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

                <DashboardHeader title="Project Details" />

                <div className="project-details-container">

                    {/* Back Button */}
                    <button
                        className="back-project-btn"
                        onClick={() => navigate("/projects")}
                    >
                        ← Back to Projects
                    </button>

                    {/* Loading */}
                    {loadingProject && (
                        <p>Loading project details...</p>
                    )}

                    {/* Error */}
                    {!loadingProject && error && (
                        <div className="project-details-card">
                            <h2>{error}</h2>
                        </div>
                    )}

                    {/* Project Details */}
                    {!loadingProject && !error && project && (

                        <div className="project-details-card">

                            <div className="project-details-header">

                                <h1>{project.name}</h1>

                                <span className={`project-status ${project.status.toLowerCase().replace(" ", "-")}`}>
                                    {project.status}
                                </span>

                            </div>

                            {/* Description */}
                            <div className="project-details-section">

                                <h3>Project Description</h3>

                                <p>{project.description}</p>

                            </div>

                            {/* Start Date */}
                            <div className="project-details-section">

                                <h3>Project Start Date</h3>

                                <p>
                                    {formatDate(project.startDate)}
                                </p>

                            </div>

                            {/* Deadline */}
                            <div className="project-details-section">

                                <h3>Project Deadline</h3>

                                <p>
                                    {formatDate(project.deadline)}
                                </p>

                            </div>

                            {/* Assigned Employee */}
                            <div className="project-details-section">

                                <h3>Assigned Employee</h3>

                                <p>
                                    {project.assignedTo?.name || "Not assigned"}
                                </p>

                            </div>

                            {/* Progress */}
                            <div className="project-details-section">

                                <h3>Project Progress</h3>

                                <p>
                                    Progress tracking is not configured in the current database schema.
                                </p>

                            </div>

                        </div>

                    )}

                </div>

            </div>

        </div>

    );

}

export default ProjectDetails;
