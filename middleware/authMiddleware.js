const { verifyToken } = require("../config/authConfig");
const authenticate = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                message: "Please login first token is required"
            });
        }
        const token = authHeader.split(" ")[1];
        const decoded = verifyToken(token);
        if (!decoded.userId || !decoded.role) {
            return res.status(401).json({
                message: "Invalid token payload"
            });
        }
        req.user = {
            id: decoded.userId,
            role: decoded.role.toLowerCase()
        };
        next();
    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired token"
        });
    }
};
module.exports = { authenticate };