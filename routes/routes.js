const express = require("express");
const router = express.Router();

const { registerStudent, loginUser, logoutUser, getCurrentUser} = require("../controllers/authController");
const { getAllStudents, getStudentById, createStudent, updateStudent, deleteStudent } = require("../controllers/studentController");
const { registerFaculty, getAllFaculty, getFacultyById, updateFaculty } = require("../controllers/facultyController");
const { getAllCourses, getCourseById, createCourse, updateCourse, deleteCourse } = require("../controllers/courseController");
const { authenticate } = require("../middleware/authMiddleware");
const { allowRoles } = require("../middleware/roleMiddleware");

router.post("/auth/login", loginUser);
router.post("/auth/logout", logoutUser);
router.post("/auth/register", authenticate, allowRoles("faculty"), registerStudent);
router.get("/auth/me", authenticate, getCurrentUser);
router.get("/students", getAllStudents);
router.get("/students/:id", getStudentById);
router.post("/students", authenticate, allowRoles("faculty"), createStudent);
router.patch("/students/:id", authenticate, allowRoles("faculty"), updateStudent);
router.delete("/students/:id", authenticate, allowRoles("faculty"), deleteStudent);
router.post("/faculty/register", authenticate, allowRoles("faculty"), registerFaculty);
router.get("/faculty", getAllFaculty);
router.get("/faculty/:id", getFacultyById);
router.patch("/faculty/me", authenticate, allowRoles("faculty"), updateFaculty);
router.get("/courses", getAllCourses);
router.get("/courses/:id", getCourseById);
router.post("/courses", authenticate, allowRoles("faculty"), createCourse);
router.patch("/courses/:id", authenticate, allowRoles("faculty"), updateCourse);
router.delete("/courses/:id", authenticate, allowRoles("faculty"), deleteCourse);

module.exports = router;























