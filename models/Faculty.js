const mongoose = require('mongoose');
const validator = require("validator");
const faculty = new mongoose.Schema({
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
        validate:[validator.isEmail,"Please provide a valid email"],
    },
    password: {
        type: String,
        required: true
    },
    employeeId: {
        type: String,
        required: true,
        unique: true,
        uppercase: true,
        trim: true,
        validate:[validator.isAlphanumeric,"Employee id can only contain numbers and letters"]
    },
    specialization: {
        type: String,
        required: true
    },
    department: {
        type: String,
        required: true
    },
    experience: {
        type: Number,
        required: true,
        min: 0,
        max: 60
    }
});

module.exports = mongoose.model('Faculty', faculty);
