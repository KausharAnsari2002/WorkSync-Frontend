
import "./RecentTasks.css";
import "./TaskChart.css";

function RecentTasks() {

    const tasks = [
        {
            name: "Design Dashboard UI",
            employee: "John Doe",
            project: "WorkSync",
            priority: "High",
            status: "In Progress",
            dueDate: "02 Dec 2026"
        },
        {
            name: "Create Login API",
            employee: "Alex Smith",
            project: "WorkSync",
            priority: "Medium",
            status: "Completed",
            dueDate: "01 Dec 2026"
        },
        {
            name: "Fix Authentication Bug",
            employee: "David",
            project: "CRM System",
            priority: "High",
            status: "Pending",
            dueDate: "05 Dec 2026"
        },
        {
            name: "Build Landing Page",
            employee: "Sarah",
            project: "Portfolio Website",
            priority: "Low",
            status: "In Progress",
            dueDate: "08 Dec 2026"
        }
    ];

    return (
        <div className="recent-tasks">

            <h2>Recent Tasks</h2>

            <table>

                <thead>
                    <tr>
                        <th>Task Name</th>
                        <th>Assigned Employee</th>
                        <th>Project</th>
                        <th>Priority</th>
                        <th>Status</th>
                        <th>Due Date</th>
                    </tr>
                </thead>

                <tbody>
                    {tasks.map((task, index) => (
                        <tr key={index}>

                            <td>{task.name}</td>
                            <td>{task.employee}</td>
                            <td>{task.project}</td>

                            <td>
                                <span className={`task-priority ${task.priority.toLowerCase()}`}>
                                    {task.priority}
                                </span>
                            </td>

                            <td>
                                <span className={`task-status ${task.status.toLowerCase().replace(" ", "-")}`}>
                                    {task.status}
                                </span>
                            </td>

                            <td>{task.dueDate}</td>

                        </tr>
                    ))}
                </tbody>

            </table>

        </div>
    );
}

export default RecentTasks;
