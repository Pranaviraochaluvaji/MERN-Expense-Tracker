const mongoose = require("mongoose");

const db = async () => {
    try {
        mongoose.set("strictQuery", false);

        await mongoose.connect(process.env.MONGO_URL);

        console.log("Connected to MongoDB");
        console.log("Connected database:", mongoose.connection.name);

    } catch (error) {
        console.error("DB connection error:", error.message);
        throw error;
    }
};

module.exports = { db };