
import { useState } from "react";
import API from "../Services/api";

function AdminLogin({ onLoginSuccess, onGoToRegister }) {
    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });

    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleLogin = async (e) => {
        e.preventDefault();

        setMessage("");
        setLoading(true);

        try {
            const response = await API.post("/Auth/login", formData);

            localStorage.setItem("token", response.data.token);

            localStorage.setItem(
                "admin",
                JSON.stringify(response.data.admin)
            );

            onLoginSuccess();

        } catch (error) {
            setMessage(
                typeof error.response?.data === "string"
                    ? error.response.data
                    : "Invalid email or password."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div
            className="container-fluid d-flex justify-content-center align-items-center"
            style={{
                minHeight: "100vh",
                background: "#f4f7fb"
            }}
        >
            <div
                className="card border-0 shadow-lg p-4"
                style={{
                    width: "100%",
                    maxWidth: "420px",
                    borderRadius: "15px"
                }}
            >
                <div className="text-center mb-4">
                    <h2 className="fw-bold text-primary">
                        🎓 Student Portal
                    </h2>

                    <p className="text-muted">Admin Login</p>
                </div>

                <form onSubmit={handleLogin}>
                    <div className="mb-3">
                        <label className="form-label fw-semibold">
                            Email Address
                        </label>

                        <input
                            type="email"
                            name="email"
                            className="form-control form-control-lg"
                            placeholder="Enter your email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="mb-4">
                        <label className="form-label fw-semibold">
                            Password
                        </label>

                        <input
                            type="password"
                            name="password"
                            className="form-control form-control-lg"
                            placeholder="Enter your password"
                            value={formData.password}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary btn-lg w-100"
                        disabled={loading}
                    >
                        {loading ? "Please wait..." : "Login"}
                    </button>
                </form>

                {message && (
                    <div className="alert alert-danger mt-3 mb-0 text-center">
                        {message}
                    </div>
                )}

                <div className="text-center mt-4">
                    <p className="text-muted mb-2">
                        Don't have an admin account?
                    </p>

                    <button
                        type="button"
                        className="btn btn-outline-primary w-100"
                        onClick={onGoToRegister}
                    >
                        Create New Account
                    </button>
                </div>

                <div className="text-center mt-3">
                    <small className="text-muted">
                        © 2026 Student Portal
                    </small>
                </div>
            </div>
        </div>
    );
}

export default AdminLogin;
