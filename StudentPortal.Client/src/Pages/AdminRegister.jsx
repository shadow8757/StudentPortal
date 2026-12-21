
import { useState } from "react";
import API from "../Services/api";

function AdminRegister({ onBackToLogin }) {
    const [formData, setFormData] = useState({
        fullName: "",
        email: "",
        password: "",
        confirmPassword: ""
    });

    const [message, setMessage] = useState("");
    const [success, setSuccess] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setMessage("");
        setSuccess(false);

        if (formData.password !== formData.confirmPassword) {
            setMessage("Passwords do not match.");
            return;
        }

        setLoading(true);

        try {
            const response = await API.post("/Auth/register", formData);

            setMessage(
                typeof response.data === "string"
                    ? response.data
                    : "Admin registered successfully."
            );

            setSuccess(true);

            setFormData({
                fullName: "",
                email: "",
                password: "",
                confirmPassword: ""
            });

        } catch (error) {
            setMessage(
                typeof error.response?.data === "string"
                    ? error.response.data
                    : "Registration failed. Please try again."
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
                    maxWidth: "450px",
                    borderRadius: "15px"
                }}
            >
                <div className="text-center mb-4">
                    <h2 className="fw-bold text-primary">
                        🎓 Student Portal
                    </h2>

                    <p className="text-muted">
                        Create Admin Account
                    </p>
                </div>

                <form onSubmit={handleRegister}>

                    <div className="mb-3">
                        <label className="form-label fw-semibold">
                            Full Name
                        </label>

                        <input
                            type="text"
                            name="fullName"
                            className="form-control"
                            placeholder="Enter full name"
                            value={formData.fullName}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="mb-3">
                        <label className="form-label fw-semibold">
                            Email Address
                        </label>

                        <input
                            type="email"
                            name="email"
                            className="form-control"
                            placeholder="Enter email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="mb-3">
                        <label className="form-label fw-semibold">
                            Password
                        </label>

                        <input
                            type="password"
                            name="password"
                            className="form-control"
                            placeholder="Create password"
                            value={formData.password}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="mb-4">
                        <label className="form-label fw-semibold">
                            Confirm Password
                        </label>

                        <input
                            type="password"
                            name="confirmPassword"
                            className="form-control"
                            placeholder="Confirm password"
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary w-100"
                        disabled={loading}
                    >
                        {loading ? "Registering..." : "Create Account"}
                    </button>

                </form>

                {message && (
                    <div
                        className={`alert ${
                            success ? "alert-success" : "alert-danger"
                        } mt-3 mb-0 text-center`}
                    >
                        {message}
                    </div>
                )}

                <div className="text-center mt-3">
                    <button
                        type="button"
                        className="btn btn-link text-decoration-none"
                        onClick={onBackToLogin}
                    >
                        Already have an account? Login
                    </button>
                </div>

            </div>
        </div>
    );
}

export default AdminRegister;
