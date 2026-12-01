const Students = require("../models/Student");
const Faculty = require("../models/Faculty");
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

const getCookieOptions = (req) => {
    const isHttps = req.secure || req.headers["x-forwarded-proto"] === "https";
    return {
        httpOnly: true,
        secure: isHttps,
        sameSite: isHttps ? "none" : "lax",
        maxAge: 60 * 60 * 1000,
        path: "/",
    };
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
        res.cookie("token", token, getCookieOptions(req));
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

const logoutUser = (req, res) => {
    const { maxAge, ...clearOptions } = getCookieOptions(req);
    res.clearCookie("token", clearOptions);
    return res.status(200).json({ message: "Logged out successfully" });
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

module.exports = {
    registerStudent,
    loginUser,
    logoutUser,
    getCurrentUser
};
