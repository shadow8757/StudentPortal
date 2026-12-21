
import { useEffect, useState } from "react";
import API from "../Services/api";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import Charts from "../Components/Charts";

function StudentList({ refresh, setEditId, darkMode })  {

    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [studentsPerPage, setStudentsPerPage] = useState(5);
    const [sortOrder, setSortOrder] = useState("default");

    const [genderFilter, setGenderFilter] = useState("all");
    const [courseFilter, setCourseFilter] = useState("all");

    const [selectedIds, setSelectedIds] = useState([]);
    const [selectedStudent, setSelectedStudent] = useState(null);

    // Get All Students
    const getStudents = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get("/Student");
            setStudents(response.data);
            setSelectedIds([]);
        }
        catch (error) {
            console.log("Error fetching students:", error);
            setError("Unable to load students. Please try again.");
        }
        finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        getStudents();
    }, [refresh]);

    // Search and Filter
    const filteredStudents = students.filter(student => {

        const searchText = search.toLowerCase();

        const matchesSearch =
            student.fullName?.toLowerCase().includes(searchText) ||
            student.email?.toLowerCase().includes(searchText) ||
            student.phone?.toLowerCase().includes(searchText) ||
            student.course?.toLowerCase().includes(searchText);

        const matchesGender =
            genderFilter === "all" ||
            student.gender?.toLowerCase() === genderFilter;

        const matchesCourse =
            courseFilter === "all" ||
            student.course?.toLowerCase() === courseFilter;

        return matchesSearch && matchesGender && matchesCourse;
    });

    // Sorting
    const sortedStudents = [...filteredStudents].sort((a, b) => {

        switch (sortOrder) {
            case "name-asc":
                return (a.fullName || "").localeCompare(b.fullName || "");

            case "name-desc":
                return (b.fullName || "").localeCompare(a.fullName || "");

            case "course-asc":
                return (a.course || "").localeCompare(b.course || "");

            case "newest":
                return b.studentId - a.studentId;

            case "oldest":
                return a.studentId - b.studentId;

            default:
                return 0;
        }
    });

    // Statistics
    const totalStudents = students.length;

    const totalCourses = new Set(
        students
            .map(student => student.course?.trim().toLowerCase())
            .filter(Boolean)
    ).size;

    const maleStudents = students.filter(
        student => student.gender?.toLowerCase() === "male"
    ).length;

    const femaleStudents = students.filter(
        student => student.gender?.toLowerCase() === "female"
    ).length;

    // Recent Students
    const recentStudents = [...students]
        .sort((a, b) => b.studentId - a.studentId)
        .slice(0, 5);

    // Unique Courses
    const courses = [...new Set(
        students
            .map(student => student.course?.trim())
            .filter(Boolean)
    )];

    // Pagination
    const totalPages = Math.ceil(
        sortedStudents.length / studentsPerPage
    );

    useEffect(() => {
        if (totalPages === 0 && currentPage !== 1) {
            setCurrentPage(1);
        }
        else if (totalPages > 0 && currentPage > totalPages) {
            setCurrentPage(totalPages);
        }
    }, [totalPages, currentPage]);

    const indexOfLastStudent = currentPage * studentsPerPage;
    const indexOfFirstStudent = indexOfLastStudent - studentsPerPage;

    const currentStudents = sortedStudents.slice(
        indexOfFirstStudent,
        indexOfLastStudent
    );

    const changePage = (page) => {
        setCurrentPage(page);
    };

    // Reset Filters
    const resetFilters = () => {
        setSearch("");
        setGenderFilter("all");
        setCourseFilter("all");
        setSortOrder("default");
        setCurrentPage(1);
    };

    // Delete Single Student
    const deleteStudent = async (id) => {

        const confirmDelete = window.confirm(
            "Are you sure you want to delete this student?"
        );

        if (!confirmDelete) return;

        try {
            await API.delete(`/Student/${id}`);
            alert("Student deleted successfully!");
            await getStudents();
        }
        catch (error) {
            console.log("Delete error:", error);
            alert("Unable to delete student.");
        }
    };

    // Select All
    const isAllSelected =
        currentStudents.length > 0 &&
        currentStudents.every(student =>
            selectedIds.includes(student.studentId)
        );

    const handleSelectAll = (e) => {

        const pageIds = currentStudents.map(
            student => student.studentId
        );

        if (e.target.checked) {
            setSelectedIds(prev => [
                ...new Set([...prev, ...pageIds])
            ]);
        }
        else {
            setSelectedIds(prev =>
                prev.filter(id => !pageIds.includes(id))
            );
        }
    };

    // Select Individual Student
    const handleSelectStudent = (id) => {
        setSelectedIds(prev =>
            prev.includes(id)
                ? prev.filter(item => item !== id)
                : [...prev, id]
        );
    };

    // Bulk Delete
    const deleteSelectedStudents = async () => {

        if (selectedIds.length === 0) {
            alert("Please select students first.");
            return;
        }

        const confirmDelete = window.confirm(
            `Are you sure you want to delete ${selectedIds.length} students?`
        );

        if (!confirmDelete) return;

        try {
            await Promise.all(
                selectedIds.map(id => API.delete(`/Student/${id}`))
            );

            alert("Selected students deleted successfully!");
            await getStudents();
        }
        catch (error) {
            console.log("Bulk delete error:", error);
            alert("Unable to delete selected students.");
            await getStudents();
        }
    };

    // Export Excel
    const exportToExcel = () => {

        if (sortedStudents.length === 0) {
            alert("No students available to export!");
            return;
        }

        const excelData = sortedStudents.map(student => ({
            ID: student.studentId,
            Name: student.fullName,
            Email: student.email,
            Phone: student.phone,
            Gender: student.gender,
            Course: student.course,
            Address: student.address
        }));

        const worksheet = XLSX.utils.json_to_sheet(excelData);
        const workbook = XLSX.utils.book_new();

        XLSX.utils.book_append_sheet(
            workbook,
            worksheet,
            "Students"
        );

        XLSX.writeFile(workbook, "Students.xlsx");
    };

    // Export PDF
    const exportToPDF = () => {

        if (sortedStudents.length === 0) {
            alert("No students available to export!");
            return;
        }

        const doc = new jsPDF("landscape");

        doc.setFontSize(18);
        doc.text("Student Portal - Student Report", 14, 20);

        doc.setFontSize(11);
        doc.text(`Total Students: ${sortedStudents.length}`, 14, 30);

        const tableData = sortedStudents.map(student => [
            student.studentId,
            student.fullName,
            student.email,
            student.phone,
            student.gender,
            student.course,
            student.address
        ]);

        autoTable(doc, {
            head: [[
                "ID", "Name", "Email", "Phone",
                "Gender", "Course", "Address"
            ]],
            body: tableData,
            startY: 35,
            styles: {
                fontSize: 8,
                cellPadding: 3,
                overflow: "linebreak"
            },
            headStyles: {
                fillColor: [33, 37, 41]
            },
            theme: "grid"
        });

        doc.save("Students.pdf");
    };

    // Print All Students
    const printStudents = () => {
        window.print();
    };

    // Print Individual Student Profile
    const printStudentProfile = (student) => {

        const printWindow = window.open("", "_blank");

        if (!printWindow) {
            alert("Please allow pop-ups to print the student profile.");
            return;
        }

        const fields = [
            ["Student ID", student.studentId],
            ["Full Name", student.fullName],
            ["Email", student.email],
            ["Phone", student.phone],
            ["Gender", student.gender],
            ["Course", student.course],
            ["Address", student.address]
        ];

        const rows = fields.map(([label, value]) => `
            <tr>
                <th>${label}</th>
                <td>${String(value ?? "-").replace(/[&<>"']/g, char => ({
                    "&": "&amp;",
                    "<": "&lt;",
                    ">": "&gt;",
                    '"': "&quot;",
                    "'": "&#39;"
                })[char])}</td>
            </tr>
        `).join("");

        const safeName = String(student.fullName || "Student")
            .replace(/[&<>"']/g, "");

        printWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Student Profile - ${safeName}</title>
                <style>
                    body {
                        font-family: Arial, sans-serif;
                        padding: 35px;
                        color: #222;
                    }

                    .header {
                        text-align: center;
                        border-bottom: 2px solid #2563eb;
                        padding-bottom: 20px;
                        margin-bottom: 25px;
                    }

                    .avatar {
                        width: 75px;
                        height: 75px;
                        border-radius: 50%;
                        background: #2563eb;
                        color: white;
                        font-size: 30px;
                        display: inline-flex;
                        justify-content: center;
                        align-items: center;
                        margin-bottom: 10px;
                    }

                    h1 {
                        color: #172554;
                        margin-bottom: 5px;
                    }

                    table {
                        width: 100%;
                        border-collapse: collapse;
                    }

                    th, td {
                        border: 1px solid #ddd;
                        padding: 13px;
                        text-align: left;
                    }

                    th {
                        width: 30%;
                        background: #eff6ff;
                    }

                    .footer {
                        margin-top: 30px;
                        text-align: center;
                        color: #777;
                        font-size: 12px;
                    }

                    @media print {
                        body { padding: 10px; }
                    }
                </style>
            </head>
            <body>
                <div class="header">
                    <div class="avatar">
                        ${safeName.charAt(0).toUpperCase()}
                    </div>
                    <h1>Student Profile</h1>
                    <p>Student Management System</p>
                </div>

                <table>
                    ${rows}
                </table>

                <div class="footer">
                    <p>Student Portal - Student Report</p>
                </div>

                <script>
                    window.onload = function() {
                        window.print();
                    };
                </script>
            </body>
            </html>
        `);

        printWindow.document.close();
    };

    // Loading Screen
    if (loading) {
        return (
            <div className="text-center mt-5">
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
                <p className="mt-2">Loading Students...</p>
            </div>
        );
    }

    // Error Screen
    if (error) {
        return (
            <div className="alert alert-danger text-center">
                {error}
                <br />
                <button
                    className="btn btn-danger mt-3"
                    onClick={getStudents}
                >
                    Try Again
                </button>
            </div>
        );
    }

    return (
        <div>

            <style>
                {`
                    @media print {
                        body * {
                            visibility: hidden;
                        }

                        #student-print-area,
                        #student-print-area * {
                            visibility: visible;
                        }

                        #student-print-area {
                            position: absolute;
                            left: 0;
                            top: 0;
                            width: 100%;
                        }

                        .no-print {
                            display: none !important;
                        }
                    }
                `}
            </style>

            {/* Statistics Cards */}
            <div className="row g-3 mb-4 no-print">

                <div className="col-md-3">
                    <div className="card shadow-sm border-0">
                        <div className="card-body">
                            <h6 className="text-muted">Total Students</h6>
                            <h2 className="text-primary">{totalStudents}</h2>
                        </div>
                    </div>
                </div>

                <div className="col-md-3">
                    <div className="card shadow-sm border-0">
                        <div className="card-body">
                            <h6 className="text-muted">Total Courses</h6>
                            <h2 className="text-success">{totalCourses}</h2>
                        </div>
                    </div>
                </div>

                <div className="col-md-3">
                    <div className="card shadow-sm border-0">
                        <div className="card-body">
                            <h6 className="text-muted">Male Students</h6>
                            <h2 className="text-warning">{maleStudents}</h2>
                        </div>
                    </div>
                </div>

                <div className="col-md-3">
                    <div className="card shadow-sm border-0">
                        <div className="card-body">
                            <h6 className="text-muted">Female Students</h6>
                            <h2 className="text-danger">{femaleStudents}</h2>
                        </div>
                    </div>
                </div>

            </div>

            {/* Charts */}
            <div className="no-print mb-4">
              <Charts students={students} darkMode={darkMode} />
            </div>

            {/* Recent Students */}
           
{/* Recent Students */}
<div
    className="card shadow-sm border-0 mb-4 no-print"
    style={{
        background: darkMode ? "#1f2937" : "#ffffff",
        color: darkMode ? "#ffffff" : "#212529"
    }}
>
    <div
        className="card-header p-3"
        style={{
            background: darkMode ? "#1f2937" : "#ffffff",
            color: darkMode ? "#ffffff" : "#212529",
            borderBottom: darkMode ? "1px solid #374151" : "1px solid #dee2e6"
        }}
    >
        <h5 className="mb-0 fw-bold">
            <i className="bi bi-clock-history me-2"></i>
            Recent Students
        </h5>
        <small className={darkMode ? "text-white-50" : "text-muted"}>
            Latest 5 registered students
        </small>
    </div>

    <div className="card-body">
        {recentStudents.length === 0 ? (
            <p className={darkMode ? "text-white-50 text-center mb-0" : "text-muted text-center mb-0"}>
                No recent students available.
            </p>
        ) : (
            <div className="table-responsive">
                <table
                    className={`table table-hover align-middle mb-0 ${
                        darkMode ? "table-dark" : ""
                    }`}
                >
                    <thead className={darkMode ? "" : "table-light"}>
                        <tr>
                            <th>ID</th>
                            <th>Student Name</th>
                            <th>Email</th>
                            <th>Course</th>
                            <th>Phone</th>
                        </tr>
                    </thead>

                    <tbody>
                        {recentStudents.map(student => (
                            <tr key={student.studentId}>
                                <td>{student.studentId}</td>
                                <td className="fw-semibold">
                                    {student.fullName}
                                </td>
                                <td>{student.email}</td>
                                <td>
                                    <span className="badge bg-primary">
                                        {student.course}
                                    </span>
                                </td>
                                <td>{student.phone}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        )}
    </div>
</div>

            {/* Main Student Card */}
            <div className="card shadow-sm border-0">

                <div className="card-header bg-white p-3 d-flex justify-content-between align-items-center flex-wrap gap-2 no-print">

                    <h4 className="mb-0">All Students</h4>

                    <div className="d-flex gap-2 flex-wrap">

                        <button
                            className="btn btn-outline-primary"
                            onClick={getStudents}
                        >
                            <i className="bi bi-arrow-clockwise"></i> Refresh
                        </button>

                        <button
                            className="btn btn-success"
                            onClick={exportToExcel}
                        >
                            Export Excel
                        </button>

                        <button
                            className="btn btn-danger"
                            onClick={exportToPDF}
                        >
                            Export PDF
                        </button>

                        <button
                            className="btn btn-dark"
                            onClick={printStudents}
                        >
                            Print
                        </button>

                    </div>
                </div>

                <div className="card-body">

                    {/* Filters */}
                    <div className="row mb-3 no-print">

                        <div className="col-md-3 mb-2">
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Search Name, Email, Phone, Course..."
                                value={search}
                                onChange={e => {
                                    setSearch(e.target.value);
                                    setCurrentPage(1);
                                }}
                            />
                        </div>

                        <div className="col-md-2 mb-2">
                            <select
                                className="form-select"
                                value={genderFilter}
                                onChange={e => {
                                    setGenderFilter(e.target.value);
                                    setCurrentPage(1);
                                }}
                            >
                                <option value="all">All Genders</option>
                                <option value="male">Male</option>
                                <option value="female">Female</option>
                                <option value="other">Other</option>
                            </select>
                        </div>

                        <div className="col-md-2 mb-2">
                            <select
                                className="form-select"
                                value={courseFilter}
                                onChange={e => {
                                    setCourseFilter(e.target.value);
                                    setCurrentPage(1);
                                }}
                            >
                                <option value="all">All Courses</option>

                                {courses.map(course => (
                                    <option
                                        key={course}
                                        value={course.toLowerCase()}
                                    >
                                        {course}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="col-md-3 mb-2">
                            <select
                                className="form-select"
                                value={sortOrder}
                                onChange={e => {
                                    setSortOrder(e.target.value);
                                    setCurrentPage(1);
                                }}
                            >
                                <option value="default">Default Order</option>
                                <option value="name-asc">Name A-Z</option>
                                <option value="name-desc">Name Z-A</option>
                                <option value="course-asc">Course A-Z</option>
                                <option value="newest">Newest First</option>
                                <option value="oldest">Oldest First</option>
                            </select>
                        </div>

                        <div className="col-md-2 mb-2">
                            <select
                                className="form-select"
                                value={studentsPerPage}
                                onChange={e => {
                                    setStudentsPerPage(Number(e.target.value));
                                    setCurrentPage(1);
                                }}
                            >
                                <option value={5}>5 Records</option>
                                <option value={10}>10 Records</option>
                                <option value={20}>20 Records</option>
                                <option value={50}>50 Records</option>
                            </select>
                        </div>

                    </div>

                    {/* Action Buttons */}
                    <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3 no-print">

                        <span className="text-muted">
                            Showing {sortedStudents.length} of {totalStudents} students
                        </span>

                        <div className="d-flex gap-2">

                            <button
                                className="btn btn-outline-secondary btn-sm"
                                onClick={resetFilters}
                            >
                                Reset Filters
                            </button>

                            <button
                                className="btn btn-danger btn-sm"
                                onClick={deleteSelectedStudents}
                                disabled={selectedIds.length === 0}
                            >
                                Delete Selected ({selectedIds.length})
                            </button>

                        </div>
                    </div>

                    {/* Student Table */}
                    <div className="table-responsive" id="student-print-area">

                        <h4 className="d-none d-print-block mb-3">
                            Student Portal - Student Report
                        </h4>

<table
    className={`table table-hover table-bordered align-middle ${
        darkMode ? "table-dark" : ""
    }`}
>

                            <thead className="table-dark">
                                <tr>
                                    <th className="no-print">
                                        <input
                                            type="checkbox"
                                            checked={isAllSelected}
                                            onChange={handleSelectAll}
                                        />
                                    </th>
                                    <th>ID</th>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Phone</th>
                                    <th>Gender</th>
                                    <th>Course</th>
                                    <th>Address</th>
                                    <th className="no-print">Actions</th>
                                </tr>
                            </thead>

                            <tbody>

                                {currentStudents.map(student => (
                                    <tr key={student.studentId}>

                                        <td className="no-print">
                                            <input
                                                type="checkbox"
                                                checked={selectedIds.includes(student.studentId)}
                                                onChange={() =>
                                                    handleSelectStudent(student.studentId)
                                                }
                                            />
                                        </td>

                                        <td>{student.studentId}</td>
                                        <td>{student.fullName}</td>
                                        <td>{student.email}</td>
                                        <td>{student.phone}</td>
                                        <td>{student.gender}</td>
                                        <td>{student.course}</td>
                                        <td>{student.address}</td>

                                        <td className="text-nowrap no-print">

                                            <button
                                                className="btn btn-sm btn-info text-white me-1 mb-1"
                                                onClick={() => setSelectedStudent(student)}
                                            >
                                                View
                                            </button>

                                            <button
                                                className="btn btn-sm btn-primary me-1 mb-1"
                                                onClick={() => setEditId(student.studentId)}
                                            >
                                                Edit
                                            </button>

                                            <button
                                                className="btn btn-sm btn-danger mb-1"
                                                onClick={() => deleteStudent(student.studentId)}
                                            >
                                                Delete
                                            </button>

                                        </td>
                                    </tr>
                                ))}

                            </tbody>
                        </table>

                        {sortedStudents.length === 0 && (
                            <div className="text-center text-muted p-4">
                                <h5>No Students Found</h5>
                                <p>Try changing your search or filters.</p>
                            </div>
                        )}

                    </div>

                    {/* Pagination */}
                    {totalPages > 1 && (
                        <nav className="no-print">
                            <ul className="pagination justify-content-center mt-4">

                                <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
                                    <button
                                        className="page-link"
                                        disabled={currentPage === 1}
                                        onClick={() => changePage(currentPage - 1)}
                                    >
                                        Previous
                                    </button>
                                </li>

                                {Array.from(
                                    { length: totalPages },
                                    (_, index) => index + 1
                                ).map(page => (
                                    <li
                                        key={page}
                                        className={`page-item ${currentPage === page ? "active" : ""}`}
                                    >
                                        <button
                                            className="page-link"
                                            onClick={() => changePage(page)}
                                        >
                                            {page}
                                        </button>
                                    </li>
                                ))}

                                <li className={`page-item ${currentPage === totalPages ? "disabled" : ""}`}>
                                    <button
                                        className="page-link"
                                        disabled={currentPage === totalPages}
                                        onClick={() => changePage(currentPage + 1)}
                                    >
                                        Next
                                    </button>
                                </li>

                            </ul>
                        </nav>
                    )}

                </div>
            </div>

            {/* Professional Student Profile Modal */}
            {selectedStudent && (

                <div
                    className="modal show d-block"
                    tabIndex="-1"
                    style={{ backgroundColor: "rgba(0,0,0,0.6)" }}
                >
                    <div className="modal-dialog modal-dialog-centered modal-lg">

                        <div className="modal-content border-0 shadow">

                            {/* Modal Header */}
                            <div className="modal-header bg-primary text-white">

                                <h5 className="modal-title">
                                    <i className="bi bi-person-vcard me-2"></i>
                                    Student Profile
                                </h5>

                                <button
                                    type="button"
                                    className="btn-close btn-close-white"
                                    onClick={() => setSelectedStudent(null)}
                                ></button>

                            </div>

                            <div className="modal-body p-4">

                                {/* Student Profile Header */}
                                <div className="text-center mb-4">

                                    <div
                                        className="rounded-circle bg-primary text-white d-inline-flex justify-content-center align-items-center shadow"
                                        style={{
                                            width: "90px",
                                            height: "90px",
                                            fontSize: "36px",
                                            fontWeight: "bold"
                                        }}
                                    >
                                        {selectedStudent.fullName?.charAt(0)?.toUpperCase()}
                                    </div>

                                    <h3 className="mt-3 mb-1 fw-bold">
                                        {selectedStudent.fullName}
                                    </h3>

                                    <span className="badge bg-primary">
                                        Student ID: {selectedStudent.studentId}
                                    </span>

                                    <p className="text-muted mt-2 mb-0">
                                        Student Management System
                                    </p>

                                </div>

                                <hr />

                                {/* Personal Information */}
                                <h6 className="fw-bold text-primary mb-3">
                                    <i className="bi bi-person me-2"></i>
                                    Personal Information
                                </h6>

                                <div className="row g-3 mb-4">

                                    <div className="col-md-6">
                                        <div className="bg-light rounded p-3 h-100">
                                            <small className="text-muted">
                                                Full Name
                                            </small>
                                            <div className="fw-semibold">
                                                {selectedStudent.fullName || "-"}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="col-md-6">
                                        <div className="bg-light rounded p-3 h-100">
                                            <small className="text-muted">
                                                Gender
                                            </small>
                                            <div className="fw-semibold">
                                                {selectedStudent.gender || "-"}
                                            </div>
                                        </div>
                                    </div>

                                </div>

                                {/* Contact Information */}
                                <h6 className="fw-bold text-primary mb-3">
                                    <i className="bi bi-telephone me-2"></i>
                                    Contact Information
                                </h6>

                                <div className="row g-3 mb-4">

                                    <div className="col-md-6">
                                        <div className="bg-light rounded p-3 h-100">
                                            <small className="text-muted">
                                                Email Address
                                            </small>
                                            <div className="fw-semibold text-break">
                                                {selectedStudent.email || "-"}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="col-md-6">
                                        <div className="bg-light rounded p-3 h-100">
                                            <small className="text-muted">
                                                Phone Number
                                            </small>
                                            <div className="fw-semibold">
                                                {selectedStudent.phone || "-"}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="col-12">
                                        <div className="bg-light rounded p-3">
                                            <small className="text-muted">
                                                Address
                                            </small>
                                            <div className="fw-semibold">
                                                {selectedStudent.address || "-"}
                                            </div>
                                        </div>
                                    </div>

                                </div>

                                {/* Course Information */}
                                <h6 className="fw-bold text-primary mb-3">
                                    <i className="bi bi-book me-2"></i>
                                    Course Information
                                </h6>

                                <div className="bg-light rounded p-3">
                                    <small className="text-muted">
                                        Enrolled Course
                                    </small>
                                    <div>
                                        <span className="badge bg-success fs-6 mt-1">
                                            {selectedStudent.course || "-"}
                                        </span>
                                    </div>
                                </div>

                            </div>

                            {/* Modal Footer */}
                            <div className="modal-footer flex-wrap">

                                <button
                                    className="btn btn-secondary"
                                    onClick={() => setSelectedStudent(null)}
                                >
                                    Close
                                </button>

                                <button
                                    className="btn btn-dark"
                                    onClick={() => printStudentProfile(selectedStudent)}
                                >
                                    <i className="bi bi-printer me-2"></i>
                                    Print Profile
                                </button>

                                <button
                                    className="btn btn-primary"
                                    onClick={() => {
                                        setEditId(selectedStudent.studentId);
                                        setSelectedStudent(null);
                                    }}
                                >
                                    <i className="bi bi-pencil me-2"></i>
                                    Edit Student
                                </button>

                            </div>

                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}

export default StudentList;
