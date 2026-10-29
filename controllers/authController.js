const Students = require("../models/Student");
const Faculty = require("../models/Faculty");
// const { hashPassword } = require("../config/authConfig");
const { hashPassword, comparePassword, generateToken } = require("../config/authConfig");

const registerStudent = async (req, res, next) => {
    try {
        const { studentId, name, email, password, phone_no, course, gender, adress, department, semester } = req.body;
        const existingStudent = await Students.findOne({
            $or: [
                { studentId: studentId.toUpperCase() },
                { email: email.toLowerCase() },
                { phone_no }
            ]
        });
        if (existingStudent) {
            return res.status(409).json({
                message: "Student ID, email, or phone number already exists"
            });
        }
        const student = await Students.create({
            studentId: studentId.toUpperCase(),
            name,
            email: email.toLowerCase(),
            password: await hashPassword(password),
            phone_no,
            course,
            gender,
            adress,
            department,
            semester
        });
        const data = await Model.findById(req.user.id).select("-password");
        return res.status(201).json({
            message: "Student registered successfully",
            student: data
        });
    } catch (error) {
        next(error);
    }
};

const loginUser = async (req, res, next) => {
    try {
        const { id, password } = req.body;
        let user = await Students.findOne({
            studentId: id.toUpperCase()
        });
        let role = "student";
        if (!user) {
            user = await Faculty.findOne({
                employeeId: id.toUpperCase()
            });
            role = "faculty";
        }
        if (!user || !(await comparePassword(password, user.password))) {
            return res.status(401).json({
                message: "Invalid ID or password"
            });
        }

        const token = generateToken(user._id, role);
        return res.status(200).json({
            message: "Login successful",
            token,
            role,
            user: {
                id: user._id,
                loginId: role === "student" ? user.studentId : user.employeeId,
                name: user.name
            }
        });
    } catch (error) {
        next(error);
    }
};

const getCurrentUser = async (req, res, next) => {
    try {
        const Model = req.user.role === "faculty" ? Faculty : Students;
        const user = await Model.findById(req.user.id).select("-password");
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        return res.status(200).json({ user });
    } catch (error) {
        next(error);
    }
};


const updateCurrentUser = async (req, res, next) => {
    try {
        const Model = req.user.role === "faculty" ? Faculty : Students;
        const user = await Model.findById(req.user.id);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        if (req.body.name !== undefined) user.name = req.body.name;
        if (req.body.email !== undefined) user.email = req.body.email.toLowerCase();
        if (req.user.role === "student") {
            if (req.body.phone_no !== undefined) user.phone_no = req.body.phone_no;
            if (req.body.gender !== undefined) user.gender = req.body.gender;
            if (req.body.adress !== undefined) user.adress = req.body.adress;
        } else {
            if (req.body.specialization !== undefined) user.specialization = req.body.specialization;
            if (req.body.department !== undefined) user.department = req.body.department;
            if (req.body.experience !== undefined) user.experience = req.body.experience;
        }
        await user.save();
        const data = await Model.findById(req.user.id).select("-password");
        return res.status(200).json({
            message: "Profile updated successfully",
            user: data
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    registerStudent,
    loginUser,
    getCurrentUser,
    updateCurrentUser
};
