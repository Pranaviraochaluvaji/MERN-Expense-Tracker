
const router = require("express").Router();
const { rateLimit } = require("express-rate-limit");

const {
    register,
    login
} = require("../controllers/auth");

const {
    forgotPassword,
    resetPassword
} = require("../controllers/passwordReset");

const protect = require("../middleware/authMiddleware");

const forgotPasswordLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        message: "Too many reset requests. Try again after 15 minutes."
    }
});

const resetPasswordLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        message: "Too many attempts. Please try again later."
    }
});

router.post("/register", register);
router.post("/login", login);

router.post(
    "/forgot-password",
    forgotPasswordLimiter,
    forgotPassword
);

router.post(
    "/reset-password",
    resetPasswordLimiter,
    resetPassword
);

router.get("/profile", protect, (req, res) => {
    res.status(200).json({
        user: {
            id: req.user._id,
            name: req.user.name,
            email: req.user.email
        }
    });
});

module.exports = router;