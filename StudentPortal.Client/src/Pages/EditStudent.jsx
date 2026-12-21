
import { useEffect, useState } from "react";
import API from "../Services/api";

function EditStudent({ studentId, onUpdated, onCancel }) {

    const [student, setStudent] = useState({
        fullName: "",
        email: "",
        phone: "",
        gender: "",
        course: "",
        address: ""
    });

    const [loading, setLoading] = useState(true);
    const [errors, setErrors] = useState({});

    // Get Student By ID
    useEffect(() => {

        const getStudent = async () => {
            try {
                const response = await API.get(`/Student/${studentId}`);
                setStudent(response.data);
            }
            catch (error) {
                console.log("Error fetching student:", error);
                alert("Student not found");
            }
            finally {
                setLoading(false);
            }
        };

        getStudent();

    }, [studentId]);

    // Handle Input Change
    const handleChange = (e) => {

        const { name, value } = e.target;

        setStudent({
            ...student,
            [name]: value
        });

        setErrors({
            ...errors,
            [name]: ""
        });
    };

    // Validate Form
    const validateForm = () => {

        const newErrors = {};

        // Full Name
        if (student.fullName.trim().length < 3) {
            newErrors.fullName = "Name must be at least 3 characters.";
        }

        // Email
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(student.email.trim())) {
            newErrors.email = "Please enter a valid email.";
        }

        // Phone
        const phonePattern = /^[0-9]{10}$/;

        if (!phonePattern.test(student.phone)) {
            newErrors.phone = "Phone number must be exactly 10 digits.";
        }

        // Gender
        if (!student.gender) {
            newErrors.gender = "Please select gender.";
        }

        // Course
        if (student.course.trim().length === 0) {
            newErrors.course = "Course is required.";
        }

        // Address
        if (student.address.trim().length < 5) {
            newErrors.address = "Address must be at least 5 characters.";
        }

        setErrors(newErrors);

        return Object.keys(newErrors).length === 0;
    };

    // Update Student
    const handleSubmit = async (e) => {

        e.preventDefault();

        // Check Validation
        if (!validateForm()) {
            return;
        }

        try {
            await API.put(`/Student/${studentId}`, student);

            alert("Student updated successfully!");

            onUpdated();
        }
        catch (error) {
            console.log("Error updating student:", error);
            alert("Error updating student");
        }
    };

    if (loading) {
        return <h3 className="text-center mt-5">Loading Student...</h3>;
    }

    return (
        <div className="card shadow-sm border-0">

            <div className="card-header bg-white p-3">
                <h4 className="mb-0">Edit Student</h4>
            </div>

            <div className="card-body p-4">

                <form onSubmit={handleSubmit}>

                    <div className="row">

                        {/* Full Name */}
                        <div className="col-md-6 mb-3">
                            <label className="form-label">Full Name</label>

                            <input
                                type="text"
                                name="fullName"
                                className="form-control"
                                value={student.fullName}
                                onChange={handleChange}
                            />

                            {errors.fullName && (
                                <small className="text-danger">
                                    {errors.fullName}
                                </small>
                            )}
                        </div>

                        {/* Email */}
                        <div className="col-md-6 mb-3">
                            <label className="form-label">Email Address</label>

                            <input
                                type="text"
                                name="email"
                                className="form-control"
                                value={student.email}
                                onChange={handleChange}
                            />

                            {errors.email && (
                                <small className="text-danger">
                                    {errors.email}
                                </small>
                            )}
                        </div>

                        {/* Phone */}
                        <div className="col-md-6 mb-3">
                            <label className="form-label">Phone Number</label>

                            <input
                                type="text"
                                name="phone"
                                className="form-control"
                                value={student.phone}
                                onChange={handleChange}
                            />

                            {errors.phone && (
                                <small className="text-danger">
                                    {errors.phone}
                                </small>
                            )}
                        </div>

                        {/* Gender */}
                        <div className="col-md-6 mb-3">
                            <label className="form-label">Gender</label>

                            <select
                                name="gender"
                                className="form-select"
                                value={student.gender}
                                onChange={handleChange}
                            >
                                <option value="">Select Gender</option>
                                <option value="Male">Male</option>
                                <option value="Female">Female</option>
                                <option value="Other">Other</option>
                            </select>

                            {errors.gender && (
                                <small className="text-danger">
                                    {errors.gender}
                                </small>
                            )}
                        </div>

                        {/* Course */}
                        <div className="col-md-6 mb-3">
                            <label className="form-label">Course</label>

                            <input
                                type="text"
                                name="course"
                                className="form-control"
                                value={student.course}
                                onChange={handleChange}
                            />

                            {errors.course && (
                                <small className="text-danger">
                                    {errors.course}
                                </small>
                            )}
                        </div>

                        {/* Address */}
                        <div className="col-md-6 mb-3">
                            <label className="form-label">Address</label>

                            <textarea
                                name="address"
                                className="form-control"
                                rows="3"
                                value={student.address}
                                onChange={handleChange}
                            />

                            {errors.address && (
                                <small className="text-danger">
                                    {errors.address}
                                </small>
                            )}
                        </div>

                    </div>

                    <button
                        type="submit"
                        className="btn btn-success px-4 me-2"
                    >
                        Update Student
                    </button>

                    <button
                        type="button"
                        className="btn btn-secondary px-4"
                        onClick={onCancel}
                    >
                        Cancel
                    </button>

                </form>

            </div>
        </div>
    );
}

export default EditStudent;
