const Students = require("../models/Student");
const { hashPassword } = require("../config/authConfig");

const getAllStudents = async (req, res, next) => {
    try {
        const data = await Students.find().select("-password").populate("course");
        return res.status(200).json(data);
    } catch (error) {
        next(error);
    }
};

const getStudentById = async (req, res, next) => {
    try {
        const student = await Students.findById(req.params.id).select("-password").populate("course");
        if (!student) {
            return res.status(404).json({
                message: "Student not found"
            });
        }
        return res.status(200).json({
            message: "Student fetched successfully", student
        });
    } catch (error) {
        next(error);
    }
};

const createStudent = async (req, res, next) => {
    try {
        const { studentId, name, email, password, phone_no, course, gender, adress, department, semester, admissionDate, status } = req.body;
        if (!studentId || !name || !email || !password || !phone_no || !course || !gender || !department || semester === undefined) {
            return res.status(400).json({
                message: "Please provide all required student fields"
            });
        }
        const normalizedStudentId = studentId.trim().toUpperCase();
        const normalizedEmail = email.trim().toLowerCase();
        const existingStudent = await Students.findOne({
            $or: [
                { studentId: normalizedStudentId },
                { email: normalizedEmail },
                { phone_no }
            ]
        });
        if (existingStudent) {
            return res.status(409).json({
                message: "Student ID, email, or phone number already exists"
            });
        }
        const data = new Students({
            studentId: normalizedStudentId,
            name,
            email: normalizedEmail,
            password: await hashPassword(password),
            phone_no,
            course,
            gender,
            adress,
            department,
            semester,
            ...(admissionDate !== undefined && { admissionDate }),
            ...(status !== undefined && { status })
        });
        const saved = await data.save();
        const student = await Model.findById(req.user.id).select("-password").populate("course");
        return res.status(201).json({
            message: "Student created successfully", student
        });
    } catch (error) {
        next(error);
    }
};

// const updateStudent = async (req, res, next) => {
//     try {
//         const student = await Students.findById(req.params.id);

//         if (!student) {
//             return res.status(404).json({
//                 message: "Student not found"
//             });
//         }

//         // Update course only if it is provided
//         if (req.body.course !== undefined) {
//             student.course = req.body.course;
//         }

//         await student.save();

//         // Fetch updated student with complete course details
//         const updatedStudent = await Students.findById(student._id)
//             .select("-password")
//             .populate("course");

//         return res.status(200).json({
//             message: "Student updated successfully",
//             student: updatedStudent
//         });
//     } catch (error) {
//         next(error);
//     }
// };
const updateStudent = async (req, res, next) => {
    try {
        const student = await Students.findById(req.params.id);
        if (!student) {
            return res.status(404).json({
                message: "Student not found"
            });
        }
        if (req.user.role === "faculty") {
            if (req.body.course !== undefined) {
                student.course = req.body.course;
            }
        }
        if (req.body.name !== undefined) student.name = req.body.name;
        if (req.body.email !== undefined) student.email = req.body.email.trim().toLowerCase();
        if (req.body.phone_no !== undefined) student.phone_no = req.body.phone_no;
        if (req.body.gender !== undefined) student.gender = req.body.gender;
        if (req.body.adress !== undefined) student.adress = req.body.adress;
        if (req.user.role === "faculty") {
            if (req.body.department !== undefined) student.department = req.body.department;
            if (req.body.semester !== undefined) student.semester = req.body.semester;
            if (req.body.course !== undefined) student.course = req.body.course;
            if (req.body.status !== undefined) student.status = req.body.status;
            if (req.body.admissionDate !== undefined) student.admissionDate = req.body.admissionDate;
        }
        await student.save();
        const data = student.toObject();
        delete data.password;
        return res.status(200).json({
            message: "Student updated successfully",
            student: data
        });
    } catch (error) {
        next(error);
    }
};


const deleteStudent = async (req, res, next) => {
    try {
        const data = await Students.findByIdAndDelete(req.params.id);
        if (!data) {
            return res.status(404).json({
                message: "Student not found"
            });
        }
        return res.status(200).json({
            message: `Student ${data.name} has been deleted`
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getAllStudents,
    getStudentById,
    createStudent,
    updateStudent,
    deleteStudent
};