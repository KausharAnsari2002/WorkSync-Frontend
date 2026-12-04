
import {
    PieChart,
    Pie,
    Cell,
    Tooltip,
    Legend,
    ResponsiveContainer
} from "recharts";

import "./ProjectChart.css";

function ProjectChart() {

    const data = [
        { name: "Completed", value: 12 },
        { name: "In Progress", value: 8 },
        { name: "Pending", value: 5 }
    ];

    const COLORS = ["#16a34a", "#3b82f6", "#f59e0b"];

    return (
        <div className="project-chart">

            <h2>Project Status Overview</h2>

            <ResponsiveContainer width="100%" height={300}>

                <PieChart>

                    <Pie
                        data={data}
                        cx="50%"
                        cy="50%"
                        outerRadius={100}
                        dataKey="value"
                        nameKey="name"
                        label
                    >

                        {data.map((entry, index) => (
                            <Cell
                                key={entry.name}
                                fill={COLORS[index]}
                            />
                        ))}

                    </Pie>

                    <Tooltip />

                    <Legend />

                </PieChart>

            </ResponsiveContainer>

        </div>
    );
}

export default ProjectChart;
