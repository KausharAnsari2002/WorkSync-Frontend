
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer
} from "recharts";

import "./TaskChart.css";

function TaskChart() {

    const data = [
        {
            name: "Completed",
            tasks: 45
        },
        {
            name: "In Progress",
            tasks: 25
        },
        {
            name: "Pending",
            tasks: 16
        }
    ];

    return (
        <div className="task-chart">

            <h2>Task Overview</h2>

            <ResponsiveContainer width="100%" height={300}>

                <BarChart data={data}>

                    <CartesianGrid strokeDasharray="3 3" />

                    <XAxis dataKey="name" />

                    <YAxis />

                    <Tooltip />

                    <Legend />

                    <Bar
                        dataKey="tasks"
                        fill="#3b82f6"
                        name="Total Tasks"
                    />

                </BarChart>

            </ResponsiveContainer>

        </div>
    );
}

export default TaskChart;
