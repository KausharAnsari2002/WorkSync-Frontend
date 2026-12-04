
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/axios";
import "./Login.css";

function Login() {

    const navigate = useNavigate();

    // Access AuthContext
    const { login } = useAuth();

    const [showPassword, setShowPassword] = useState(false);

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        try {
            setLoading(true);

            const response = await api.post("/auth/login", {
                email,
                password
            });

            // Store token and user using AuthContext
            login(
                response.data.token,
                response.data.user
            );

            setSuccess(response.data.message);

            // Role-based dashboard navigation
            setTimeout(() => {

                if (response.data.user.role === "admin") {
                    navigate("/admin/dashboard");
                } else {
                    navigate("/employee/dashboard");
                }

            }, 1000);

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Login failed. Please try again."
            );

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-container">

            <div className="login-card">

                <div className="login-header">
                    <h1>WorkSync</h1>
                    <p>Welcome back! Please login to your account.</p>
                </div>

                <form onSubmit={handleSubmit}>

                    {error && (
                        <p style={{ color: "red" }}>{error}</p>
                    )}

                    {success && (
                        <p style={{ color: "green" }}>{success}</p>
                    )}

                    <div className="form-group">
                        <label>Email Address</label>

                        <input
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Password</label>

                        <div className="password-wrapper">

                            <input
                                type={showPassword ? "text" : "password"}
                                placeholder="Enter your password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />

                            <button
                                type="button"
                                className="password-toggle"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? "Hide" : "Show"}
                            </button>

                        </div>
                    </div>

                    <div className="login-options">

                        <label className="remember-me">
                            <input type="checkbox" />
                            Remember me
                        </label>

                        <Link to="/forgot-password">
                            Forgot password?
                        </Link>

                    </div>

                    <button
                        type="submit"
                        className="login-btn"
                        disabled={loading}
                    >
                        {loading ? "Logging in..." : "Login"}
                    </button>

                </form>

                <div className="register-link">
                    <p>
                        Don't have an account?
                        {" "}
                        <Link to="/register">Register</Link>
                    </p>
                </div>

            </div>

        </div>
    );
}

export default Login;
