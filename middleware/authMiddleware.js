const { verifyToken } = require("../config/authConfig");

const parseCookieToken = (cookieHeader = "") => {
    const cookies = cookieHeader.split(";");
    for (const entry of cookies) {
        const [rawKey, ...rawVal] = entry.split("=");
        if (rawKey && rawKey.trim() === "token") {
            return decodeURIComponent(rawVal.join("=").trim());
        }
    }
    return null;
};

const authenticate = (req, res, next) => {
    try {
        const cookieToken = parseCookieToken(req.headers.cookie);
        const authHeader = req.headers.authorization;
        const bearerToken =
            authHeader && authHeader.startsWith("Bearer ") ? authHeader.split(" ")[1] : null;
        const token = cookieToken || bearerToken;

        if (!token) {
            return res.status(401).json({
                message: "Please login first token is required"
            });
        }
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