
import { Routes, Route, Navigate } from "react-router-dom";
import "./App.css";

import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";

import ProtectedRoute from "./components/ProtectedRoute";
import RoleBasedRoute from "./components/RoleBasedRoute";

import Dashboard from "./pages/Dashboard";
import Projects from "./pages/Projects";
import ProjectDetails from "./pages/ProjectDetails";
import Tasks from "./pages/Tasks";
import TaskDetails from "./pages/TaskDetails";

import Footer from "./components/Footer";

function App() {
    return (
        <>
            <Routes>

                {/* Default Route */}
                <Route
                    path="/"
                    element={<Navigate to="/login" />}
                />

                {/* Authentication Routes */}
                <Route path="/login" element={<Login />} />

                <Route path="/register" element={<Register />} />

                <Route
                    path="/forgot-password"
                    element={<ForgotPassword />}
                />

                {/* Protected Routes */}
                <Route element={<ProtectedRoute />}>

                    {/* Admin Only */}
                    <Route element={<RoleBasedRoute allowedRoles={["admin"]} />}>
                        <Route
                            path="/admin/dashboard"
                            element={<Dashboard title="Admin Dashboard" />}
                        />
                    </Route>

                    {/* Employee Only */}
                    <Route element={<RoleBasedRoute allowedRoles={["employee"]} />}>
                        <Route
                            path="/employee/dashboard"
                            element={<Dashboard title="Employee Dashboard" />}
                        />
                    </Route>

                    {/* Project Management */}
                    <Route
                        path="/projects"
                        element={<Projects />}
                    />

                    <Route
                        path="/projects/:id"
                        element={<ProjectDetails />}
                    />

                    {/* Task Management */}
                    <Route
                        path="/tasks"
                        element={<Tasks />}
                    />

                    <Route
                        path="/tasks/:id"
                        element={<TaskDetails />}
                    />

                </Route>

                {/* Invalid Route */}
                <Route
                    path="*"
                    element={<Navigate to="/login" />}
                />

            </Routes>

            {/* Footer */}
            <Footer />
        </>
    );
}

export default App;
