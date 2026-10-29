const Course = require("../models/Course");

const getAllCourses = async (req, res, next) => {
    try {
        const data = await Course.find()
            .populate("faculty", "-password");
        return res.status(200).json(data);
    } catch (error) {
        next(error);
    }
};

const getCourseById = async (req, res, next) => {
    try {
        const data = await Course.findById(req.params.id)
            .populate("faculty", "-password");
        if (!data) {
            return res.status(404).json({
                message: "Course not found"
            });
        }
        return res.status(200).json(data);
    } catch (error) {
        next(error);
    }
};

const createCourse = async (req, res, next) => {
    try {
        const data = new Course({...req.body,faculty: req.user.id});
        data.faculty = req.user.id;
        const result = await data.save();
        return res.status(201).json({
            message: "Course created successfully",
            course: result
        });
    } catch (error) {
        next(error);
    }
};

const updateCourse = async (req, res, next) => {
    try {
        const course = await Course.findById(req.params.id);
        if (!course) {
            return res.status(404).json({ message: "Course not found" });
        }
        if (!course.faculty || course.faculty.toString() !== req.user.id) {
            return res.status(403).json({
                message: "You can update only your assigned courses"
            });
        }
        const { courseName, courseCode, description, department, semester } = req.body;
        if (courseName !== undefined) course.courseName = courseName;
        if (courseCode !== undefined) course.courseCode = courseCode;
        if (description !== undefined) course.description = description;
        if (department !== undefined) course.department = department;
        if (semester !== undefined) course.semester = semester;
        const result = await course.save();
        return res.status(200).json({
            message: "Course updated successfully",
            course: result
        });
    } catch (error) {
        next(error);
    }
};


const deleteCourse = async (req, res, next) => {
    try {
        const course = await Course.findById(req.params.id);
        if (!course) {
            return res.status(404).json({
                message: "Course not found"
            });
        }
        if (!course.faculty ||course.faculty.toString() !== req.user.id) {
            return res.status(403).json({
                message: "You can delete only your assigned courses"
            });
        }
        await course.deleteOne();
        return res.status(200).json({
            message: "Course deleted successfully"
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getAllCourses,
    getCourseById,
    createCourse,
    updateCourse,
    deleteCourse
};