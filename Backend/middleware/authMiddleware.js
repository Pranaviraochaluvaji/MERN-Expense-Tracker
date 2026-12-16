
const jwt = require("jsonwebtoken");
const User = require("../models/userModel");

const protect = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                message: "Access denied. Please log in."
            });
        }

        const token = authHeader.split(" ")[1];

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET,
            { algorithms: ["HS256"] }
        );

        const user = await User.findById(decoded.id)
        .select("+passwordChangedAt");

        if (!user) {
            return res.status(401).json({
                message: "User account not found"
            });
        }if (
    user.passwordChangedAt &&
    decoded.iat * 1000 <= user.passwordChangedAt.getTime()
) {
    return res.status(401).json({
        message: "Password changed. Please log in again."
    });
}   
    if (
    user.passwordChangedAt &&
    decoded.iat * 1000 <= user.passwordChangedAt.getTime()
) {
    return res.status(401).json({
        message: "Password changed. Please log in again."
    });
}
        req.user = user;


        next();

    } catch (error) {
        if (error.name === "TokenExpiredError") {
            return res.status(401).json({
                message: "Session expired. Please log in again."
            });
        }

        if (
            error.name === "JsonWebTokenError" ||
            error.name === "NotBeforeError" ||
            error.name === "CastError"
        ) {
            return res.status(401).json({
                message: "Invalid authentication token"
            });
        }

        console.error("Authentication error:", error.message);

        return res.status(500).json({
            message: "Authentication failed"
        });
    }
};

module.exports = protect;