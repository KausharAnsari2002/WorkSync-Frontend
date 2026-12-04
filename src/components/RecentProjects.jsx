
import "./RecentProjects.css";

function RecentProjects() {

    const projects = [
        {
            name: "WorkSync",
            manager: "John Doe",
            team: 5,
            status: "In Progress",
            startDate: "10 Nov 2026"
        },
        {
            name: "E-Commerce Website",
            manager: "Alex Smith",
            team: 4,
            status: "Completed",
            startDate: "05 Nov 2026"
        },
        {
            name: "CRM System",
            manager: "David",
            team: 6,
            status: "Pending",
            startDate: "15 Nov 2026"
        },
        {
            name: "Portfolio Website",
            manager: "Sarah",
            team: 3,
            status: "In Progress",
            startDate: "20 Nov 2026"
        }
    ];

    return (
        <div className="recent-projects">

            <h2>Recent Projects</h2>

            <table>

                <thead>
                    <tr>
                        <th>Project Name</th>
                        <th>Project Manager</th>
                        <th>Team Members</th>
                        <th>Status</th>
                        <th>Start Date</th>
                    </tr>
                </thead>

                <tbody>
                    {projects.map((project, index) => (
                        <tr key={index}>
                            <td>{project.name}</td>
                            <td>{project.manager}</td>
                            <td>{project.team}</td>
                            <td>
                                <span className={`project-status ${project.status.toLowerCase().replace(" ", "-")}`}>
                                    {project.status}
                                </span>
                            </td>
                            <td>{project.startDate}</td>
                        </tr>
                    ))}
                </tbody>

            </table>

        </div>
    );
}

export default RecentProjects;
