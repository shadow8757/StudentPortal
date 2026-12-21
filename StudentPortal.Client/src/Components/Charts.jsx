
import {
    Chart as ChartJS,
    ArcElement,
    Tooltip,
    Legend,
    CategoryScale,
    LinearScale,
    BarElement,
    Title
} from "chart.js";

import { Pie, Bar } from "react-chartjs-2";

ChartJS.register(
    ArcElement,
    Tooltip,
    Legend,
    CategoryScale,
    LinearScale,
    BarElement,
    Title
);

function Charts({ students = [], darkMode = false }) {

    // Gender Statistics
    const male = students.filter(
        s => s.gender?.toLowerCase() === "male"
    ).length;

    const female = students.filter(
        s => s.gender?.toLowerCase() === "female"
    ).length;

    const other = students.length - male - female;

    // Course Statistics
    const courseCounts = students.reduce((result, student) => {
        const course = student.course || "Other";
        result[course] = (result[course] || 0) + 1;
        return result;
    }, {});

    // Theme Colors
    const textColor = darkMode ? "#ffffff" : "#666666";
    const gridColor = darkMode ? "#374151" : "#e5e7eb";
    const cardColor = darkMode ? "#1f2937" : "#ffffff";

    // Gender Chart Data
    const genderData = {
        labels: ["Male", "Female", "Other"],
        datasets: [{
            label: "Students",
            data: [male, female, other],
            backgroundColor: [
                "#4e73df",
                "#e83e8c",
                "#36b9cc"
            ],
            borderColor: cardColor,
            borderWidth: 2
        }]
    };

    // Course Chart Data
    const courseData = {
        labels: Object.keys(courseCounts),
        datasets: [{
            label: "Students per Course",
            data: Object.values(courseCounts),
            backgroundColor: "#4e73df",
            borderRadius: 5
        }]
    };

    // Common Chart Options
    const commonOptions = {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
            legend: {
                labels: {
                    color: textColor
                }
            },
            tooltip: {
                backgroundColor: darkMode ? "#020617" : "#333333",
                titleColor: "#ffffff",
                bodyColor: "#ffffff"
            }
        }
    };

    // Bar Chart Options
    const barOptions = {
        ...commonOptions,
        scales: {
            x: {
                ticks: {
                    color: textColor
                },
                grid: {
                    color: gridColor
                }
            },
            y: {
                beginAtZero: true,
                ticks: {
                    color: textColor,
                    precision: 0
                },
                grid: {
                    color: gridColor
                }
            }
        }
    };

    // Empty Students
    if (!students.length) {
        return (
            <div className={`alert ${darkMode ? "alert-dark" : "alert-info"}`}>
                Add students to see charts.
            </div>
        );
    }

    return (
        <div className="row g-4 mb-4">

            {/* Gender Distribution */}
            <div className="col-md-5">
                <div
                    className="card p-3 shadow-sm h-100 border-0"
                    style={{
                        background: cardColor,
                        color: textColor
                    }}
                >
                    <h5 className="mb-3">
                        Gender Distribution
                    </h5>

                    <Pie
                        data={genderData}
                        options={{
                            ...commonOptions
                        }}
                    />
                </div>
            </div>

            {/* Course Distribution */}
            <div className="col-md-7">
                <div
                    className="card p-3 shadow-sm h-100 border-0"
                    style={{
                        background: cardColor,
                        color: textColor
                    }}
                >
                    <h5 className="mb-3">
                        Course Distribution
                    </h5>

                    <Bar
                        data={courseData}
                        options={barOptions}
                    />
                </div>
            </div>

        </div>
    );
}

export default Charts;
