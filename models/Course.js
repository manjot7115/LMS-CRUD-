const mongoose = require('mongoose');
const validator = require("validator");
const course = new mongoose.Schema({
    courseName: {
        type: String,
        required: true,
        trim: true
    },
    courseCode: {
        type: String,
        required: true,
        uppercase: true,
        trim: true,
        unique: true,
        validate:[validator.isAlphanumeric,"Course code can only contain numbers and letters"]
    },
    description: {
        type: String,
        required: true,
        minlength: 20,
        maxlength: 50
    },
    department: {
        type: String,
        required: true,
        minlength: 2,
        maxlength: 100
    },
    semester: {
        type: Number,
        required: true,
        min: 1,
        max: 8
    },
    faculty: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Faculty',
        default: null
    }
});

module.exports = mongoose.model('Course', course);
