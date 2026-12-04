
import { useState } from "react";
import { Link } from "react-router-dom";
import "./ForgotPassword.css";

function ForgotPassword() {

    const [email, setEmail] = useState("");

    const handleSubmit = (e) => {
        e.preventDefault();

        console.log("Password reset requested for:", email);
    };

    return (
        <div className="forgot-container">

            <div className="forgot-card">

                <div className="forgot-header">
                    <h1>WorkSync</h1>

                    <h2>Forgot Password?</h2>

                    <p>
                        Enter your registered email address.
                        We'll help you reset your password.
                    </p>
                </div>

                <form onSubmit={handleSubmit}>

                    <div className="forgot-group">

                        <label>Email Address</label>

                        <input
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />

                    </div>

                    <button type="submit" className="forgot-btn">
                        Send Reset Link
                    </button>

                </form>

                <div className="back-login">
                    <Link to="/login">
                        ← Back to Login
                    </Link>
                </div>

            </div>

        </div>
    );
}

export default ForgotPassword;
