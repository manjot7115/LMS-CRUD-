const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema(
    {
        studentId: {
            type: String,
            required: true,
            unique: true,
            uppercase: true,
            trim: true,
        },

        name: {
            type: String,
            required: true,
            trim: true,
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
        },

        password: {
            type: String,
            required: true,
        },

        phone_no: {
            type: String,
            required: true,
            unique: true,
            match: [/^[0-9]{10}$/, "Phone number must contain 10 digits"],
        },

        course: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Course",
            },
        ],

        gender: {
            type: String,
            enum: ["Male", "Female", "Others"],
            required: true,
        },

        adress: {
            city: { type: String, trim: true },
            state: { type: String, trim: true },
            pincode: { type: String, trim: true },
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