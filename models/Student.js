const mongoose = require("mongoose");
const validator = require("validator");
const studentSchema = new mongoose.Schema(
    {
        studentId: {
            type: String,
            required: true,
            unique: true,
            uppercase: true,
            trim: true,
            validate: [validator.isAlphanumeric, "Student id can only contain numbers and letters"]
        },

        name: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
            validate: [validator.isEmail, "Please provide a valid email"]
        },

        password: {
            type: String,
            required: true
        },

        phone_no: {
            type: String,
            required: true,
            unique: true,
            validate: [validator.isMobilePhone, "Please provide valid phone number"]
        },

        course: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Course",
            }
        ],

        gender: {
            type: String,
            enum: ["Male", "Female", "Others"],
            required: true
        },

        adress: {
            city: { type: String, trim: true },
            state: { type: String, trim: true },
            pincode: {
                type: String, trim: true,
                validate: [(val) => validator.isPostalCode(val, "IN"), "Please provide valid pin code"]
            },
        },

        department: {
            type: String,
            required: true,
            trim: true,
        },

        semester: {
            type: Number,
            min: 1,
            max: 8,
            required: true,
        },

        admissionDate: {
            type: Date,
            default: Date.now,
        },

        status: {
            type: String,
            enum: ["Active", "Inactive", "Pending"],
            default: "Active",
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model("Students", studentSchema);