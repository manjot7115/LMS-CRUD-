const express = require("express");
const router = express.Router();

const {registerStudent,loginUser,getCurrentUser,updateCurrentUser}=require("../controllers/authController");
const {getAllStudents,getStudentById,createStudent,updateStudent,deleteStudent} = require("../controllers/studentController");
const {registerFaculty,getAllFaculty,getFacultyById,updateFaculty}=require("../controllers/facultyController");
const {getAllCourses,getCourseById,createCourse,updateCourse,deleteCourse}=require("../controllers/courseController");
const { authenticate } = require("../middleware/authMiddleware");
const {allowRoles}=require("../middleware/roleMiddleware");

router.post("/auth/login", loginUser);
router.post("/auth/register",authenticate,allowRoles("faculty"),registerStudent);
router.get("/auth/me",authenticate,getCurrentUser);
router.patch("/auth/me",authenticate,updateCurrentUser);
router.get("/students",authenticate,allowRoles("faculty"),getAllStudents);
router.get("/students/:id",authenticate,allowRoles("student", "faculty"),getStudentById);
router.post("/students",authenticate,allowRoles("faculty"),createStudent);
router.patch("/students/:id",authenticate,allowRoles("student", "faculty"),updateStudent);
router.delete("/students/:id",authenticate,allowRoles("faculty"),deleteStudent);
router.post("/faculty/register",authenticate,allowRoles("faculty"),registerFaculty);
router.get("/faculty",getAllFaculty);
router.get("/faculty/:id",getFacultyById);
router.patch("/faculty/me",authenticate,allowRoles("faculty"),updateFaculty);
router.get("/courses",getAllCourses);
router.get("/courses/:id",getCourseById);
router.post("/courses",authenticate,allowRoles("faculty"),createCourse);
router.patch("/courses/:id",authenticate,allowRoles("faculty"),updateCourse);
router.delete("/courses/:id",authenticate,allowRoles("faculty"),deleteCourse);

module.exports = router;























