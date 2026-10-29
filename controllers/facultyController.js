const Faculty = require("../models/Faculty");
const { hashPassword } = require("../config/authConfig");
const registerFaculty = async (req, res, next) => {
    try {
        const { name, email, password, employeeId, specialization, department, experience } = req.body;
        if (!name || !email || !password || !employeeId || !specialization || !department || experience === undefined) {
            return res.status(400).json({
                message: "Please provide all required faculty fields"
            });
        }
        const normalizedEmail = email.trim().toLowerCase();
        const normalizedEmployeeId = employeeId.trim().toUpperCase();
        const existingFaculty = await Faculty.findOne({
            $or: [
                { email: normalizedEmail },
                { employeeId: normalizedEmployeeId }
            ]
        });
        if (existingFaculty) {
            return res.status(409).json({
                message: "Email or Employee ID already exists"
            });
        }
        const faculty = new Faculty({
            name,
            email: normalizedEmail,
            password: await hashPassword(password),
            employeeId: normalizedEmployeeId,
            specialization,
            department,
            experience
        });
        const savedFaculty = await faculty.save();
        const result = await Model.findById(req.user.id).select("-password");
        return res.status(201).json({
            message: "Faculty registered successfully",
            faculty: result
        });
    } catch (error) {
        next(error);
    }
};

const getAllFaculty = async (req, res, next) => {
    try {
        const data = await Faculty.find().select("-password");
        return res.status(200).json(data);
    } catch (error) {
        next(error);
    }
};

const getFacultyById = async (req, res, next) => {
    try {
        const data = await Faculty.findById(req.params.id).select("-password");
        if (!data) {
            return res.status(404).json({
                message: "Faculty not found"
            });
        }
        return res.status(200).json(data);
    } catch (error) {
        next(error);
    }
};


const updateFaculty = async (req, res, next) => {
    try {
        const faculty = await Faculty.findById(req.user.id);
        if (!faculty) {
            return res.status(404).json({
                message: "Faculty not found"
            });
        }
        if (req.body.name !== undefined) faculty.name = req.body.name;
        if (req.body.email !== undefined) faculty.email = req.body.email.trim().toLowerCase();
        if (req.body.specialization !== undefined) faculty.specialization = req.body.specialization;
        if (req.body.department !== undefined) faculty.department = req.body.department;
        if (req.body.experience !== undefined) faculty.experience = req.body.experience;
        await faculty.save();
        const data = faculty.toObject();
        delete data.password;
        return res.status(200).json({
            message: "Faculty profile updated successfully",
            faculty: data
        });
    } catch (error) {
        next(error);
    }
};


module.exports = {
    registerFaculty,
    getAllFaculty,
    getFacultyById,
    updateFaculty
};