
const crypto = require("crypto");
const bcrypt = require("bcryptjs");

const User = require("../models/userModel");
const sendEmail = require("../utils/sendEmail");

// Request password reset
exports.forgotPassword = async (req, res) => {
    const genericMessage =
        "If an account exists with this email, a password reset link will be sent.";

    try {
        const { email } = req.body;

        if (typeof email !== "string" || !email.trim()) {
            return res.status(400).json({
                message: "Please provide your email address."
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if (!user) {
            return res.status(200).json({
                message: genericMessage
            });
        }

        const resetToken = crypto
            .randomBytes(32)
            .toString("hex");

        const hashedToken = crypto
            .createHash("sha256")
            .update(resetToken)
            .digest("hex");

        user.resetPasswordToken = hashedToken;

        user.resetPasswordExpires =
            new Date(Date.now() + 15 * 60 * 1000);

        await user.save();

        const resetUrl = new URL(
            "/",
            process.env.FRONTEND_URL
        );

        resetUrl.searchParams.set(
            "resetToken",
            resetToken
        );

        try {
            await sendEmail({
                to: user.email,
                subject: "SpendWise - Reset Your Password",

                text: `Reset your SpendWise password using this link:

${resetUrl.toString()}

This link expires in 15 minutes.

If you did not request a password reset, ignore this email.`,

                html: `
                    <div style="font-family:Arial;max-width:500px;margin:auto;padding:30px;">
                        <h1 style="color:#047857;">
                            SpendWise
                        </h1>

                        <h2>Reset your password</h2>

                        <p>
                            We received a request to reset
                            your SpendWise password.
                        </p>

                        <a href="${resetUrl.toString()}"
                           style="display:inline-block;background:#047857;color:white;padding:14px 24px;border-radius:8px;text-decoration:none;">
                            Reset Password
                        </a>

                        <p>
                            This link expires in 15 minutes.
                        </p>

                        <p style="color:#64748B;">
                            If you did not request this,
                            you can ignore this email.
                        </p>
                    </div>
                `
            });

        } catch (emailError) {
            await User.updateOne(
                {
                    _id: user._id,
                    resetPasswordToken: hashedToken
                },
                {
                    $unset: {
                        resetPasswordToken: 1,
                        resetPasswordExpires: 1
                    }
                }
            );

            console.error("Password reset email delivery failed.");
        }

        return res.status(200).json({
            message: genericMessage
        });

    } catch (error) {
        console.error("Forgot password operation failed.");

        return res.status(500).json({
            message: "Unable to process your request."
        });
    }
};

// Reset password
exports.resetPassword = async (req, res) => {
    try {
        const { token, password } = req.body;

        if (
            typeof token !== "string" ||
            !/^[a-f0-9]{64}$/.test(token)
        ) {
            return res.status(400).json({
                message: "Invalid or expired reset link."
            });
        }

        if (
            typeof password !== "string" ||
            password.length < 8 ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            return res.status(400).json({
                message: "Password must contain at least 8 characters and not exceed 72 bytes."
            });
        }

        const hashedToken = crypto
            .createHash("sha256")
            .update(token)
            .digest("hex");

        const filter = {
            resetPasswordToken: hashedToken,
            resetPasswordExpires: {
                $gt: new Date()
            }
        };

        const user = await User.findOne(filter);

        if (!user) {
            return res.status(400).json({
                message: "Invalid or expired reset link."
            });
        }

        const hashedPassword = await bcrypt.hash(
            password,
            12
        );

        const updatedUser = await User.findOneAndUpdate(
            {
                _id: user._id,
                resetPasswordToken: hashedToken,
                resetPasswordExpires: {
                    $gt: new Date()
                }
            },
            {
                $set: {
                    password: hashedPassword,
                    passwordChangedAt: new Date()
                },
                $unset: {
                    resetPasswordToken: 1,
                    resetPasswordExpires: 1
                }
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedUser) {
            return res.status(400).json({
                message: "Invalid or expired reset link."
            });
        }

        return res.status(200).json({
            message: "Password reset successful. Please log in."
        });

    } catch (error) {
        console.error("Password reset operation failed.");

        return res.status(500).json({
            message: "Unable to reset password."
        });
    }
};
