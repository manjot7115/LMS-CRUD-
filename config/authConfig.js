const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const hashPassword = async (password) => {
    return bcrypt.hash(password, 10);
};
const comparePassword = async (password, hashedPassword) => {
    return bcrypt.compare(password, hashedPassword);
};
const generateToken = (userId, role) => {
    if (!process.env.JWT_SECRET) {
        console.log("JWT_SECRET is missing in .env");
    }
    return jwt.sign({
            userId: userId.toString(),
            role: role.toLowerCase()
        },
        process.env.JWT_SECRET,{expiresIn: "1h"}
    );
};
const verifyToken = (token) => {
    if (!process.env.JWT_SECRET) {
        console.log("JWT_SECRET is missing in .env");
    }
    return jwt.verify(token, process.env.JWT_SECRET);
};
module.exports = {
    hashPassword,
    comparePassword,
    generateToken,
    verifyToken
};