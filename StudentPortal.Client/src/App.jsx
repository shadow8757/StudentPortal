
import { useState, useEffect } from "react";
import StudentList from "./Pages/StudentList";
import AddStudent from "./Pages/AddStudent";
import EditStudent from "./Pages/EditStudent";
import AdminLogin from "./Pages/AdminLogin";
import AdminRegister from "./Pages/AdminRegister";

function App() {
    const [refresh, setRefresh] = useState(false);
    const [editId, setEditId] = useState(null);
    const [showAdd, setShowAdd] = useState(false);
    const [darkMode, setDarkMode] = useState(false);

    const [isLoggedIn, setIsLoggedIn] = useState(
        !!localStorage.getItem("token")
    );

    const [showRegister, setShowRegister] = useState(false);

    // Automatically logout when token expires or becomes invalid
    useEffect(() => {
        const handleAuthLogout = () => {
            localStorage.removeItem("token");
            localStorage.removeItem("admin");

            setIsLoggedIn(false);
            setShowRegister(false);
        };

        window.addEventListener("auth:logout", handleAuthLogout);

        return () => {
            window.removeEventListener("auth:logout", handleAuthLogout);
        };
    }, []);

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("admin");
        setIsLoggedIn(false);
        setShowRegister(false);
    };

    const handleUpdate = () => {
        setEditId(null);
        setShowAdd(false);
        setRefresh(prev => !prev);
    };

    const openDashboard = () => {
        setEditId(null);
        setShowAdd(false);
    };

    const openAddStudent = () => {
        setEditId(null);
        setShowAdd(true);
    };

    // Authentication Pages
    if (!isLoggedIn) {
        return showRegister ? (
            <AdminRegister
                onBackToLogin={() => setShowRegister(false)}
            />
        ) : (
            <AdminLogin
                onLoginSuccess={() => setIsLoggedIn(true)}
                onGoToRegister={() => setShowRegister(true)}
            />
        );
    }

    return (
        <div
            className="container-fluid p-0"
            style={{
                background: darkMode ? "#111827" : "#f4f7fb",
                color: darkMode ? "#ffffff" : "#212529",
                minHeight: "100vh"
            }}
        >
            <div className="row g-0 min-vh-100">

                {/* Sidebar */}
                <aside
                    className="col-lg-2 col-md-3 p-3"
                    style={{
                        background: darkMode ? "#020617" : "#172554",
                        minHeight: "100vh"
                    }}
                >
                    <div className="mb-5">
                        <h4 className="text-white fw-bold mb-1">
                            🎓 Student Portal
                        </h4>
                        <small className="text-white-50">
                            Management System
                        </small>
                    </div>

                    <p className="text-white-50 small fw-semibold">
                        MAIN MENU
                    </p>

                    <button
                        className={`btn w-100 text-start mb-3 ${
                            !showAdd && editId === null
                                ? "btn-primary"
                                : "btn-outline-light"
                        }`}
                        onClick={openDashboard}
                    >
                        ▦ Dashboard
                    </button>

                    <button
                        className={`btn w-100 text-start ${
                            showAdd ? "btn-primary" : "btn-outline-light"
                        }`}
                        onClick={openAddStudent}
                    >
                        ＋ Add Student
                    </button>

                    <div className="mt-5 pt-4 border-top border-secondary">
                        <small className="text-white-50">
                            Student Portal v1.0
                        </small>
                    </div>
                </aside>

                {/* Main Content */}
                <main
                    className="col-lg-10 col-md-9 p-3 p-md-4"
                    style={{
                        background: darkMode ? "#111827" : "#f4f7fb"
                    }}
                >
                    {/* Header */}
                    <header
                        className="d-flex flex-wrap justify-content-between align-items-center mb-4 p-3 rounded-3 shadow-sm"
                        style={{
                            background: darkMode ? "#1f2937" : "#ffffff",
                            color: darkMode ? "#ffffff" : "#212529"
                        }}
                    >
                        <div>
                            <h3 className="fw-bold mb-1">
                                {editId !== null
                                    ? "Edit Student"
                                    : showAdd
                                    ? "Add New Student"
                                    : "Dashboard"}
                            </h3>

                            <small className="text-muted">
                                Welcome to Student Management System
                            </small>
                        </div>

                        <div className="d-flex gap-2 align-items-center mt-3 mt-md-0">

                            <button
                                className={`btn ${
                                    darkMode ? "btn-light" : "btn-dark"
                                }`}
                                onClick={() => setDarkMode(!darkMode)}
                            >
                                {darkMode ? "☀️ Light Mode" : "🌙 Dark Mode"}
                            </button>

                            <span className="badge bg-success-subtle text-success p-2">
                                ● System Active
                            </span>

                            <button
                                className="btn btn-danger"
                                onClick={handleLogout}
                            >
                                Logout
                            </button>
                        </div>
                    </header>

                    {/* Pages */}
                    {editId !== null ? (
                        <EditStudent
                            studentId={editId}
                            onUpdated={handleUpdate}
                            onCancel={() => setEditId(null)}
                        />
                    ) : showAdd ? (
                        <AddStudent
                            setRefresh={setRefresh}
                            onCancel={() => setShowAdd(false)}
                        />
                    ) : (
                        <StudentList
                            refresh={refresh}
                            setEditId={setEditId}
                            darkMode={darkMode}
                        />
                    )}

                    {/* Footer */}
                    <footer className="text-center text-muted mt-5 py-3">
                        <small>
                            © 2026 Student Portal. All Rights Reserved.
                        </small>
                    </footer>
                </main>
            </div>
        </div>
    );
}

export default App;
