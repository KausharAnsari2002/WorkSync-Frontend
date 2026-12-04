
import "./Footer.css";

function Footer() {
    return (
        <footer className="footer">

            <div className="footer-content">

                <div className="footer-brand">
                    <h2>WorkSync</h2>
                    <p>
                        Smart Task & Project Management Platform.
                        Manage your work, projects and teams efficiently.
                    </p>
                </div>

                <div className="footer-info">
                    <h3>Quick Info</h3>
                    <p>Task Management</p>
                    <p>Project Management</p>
                    <p>Team Collaboration</p>
                </div>

                <div className="footer-version">
                    <h3>Project Details</h3>
                    <p>Version: 1.0.0</p>
                    <p>Developed by Kaushar</p>
                    <p>MERN Stack Project</p>
                </div>

            </div>

            <div className="footer-bottom">
                <p>
                    © 2026 WorkSync. All Rights Reserved.
                </p>
                <p>Made with ❤️ by Kaushar</p>
            </div>

        </footer>
    );
}

export default Footer;
