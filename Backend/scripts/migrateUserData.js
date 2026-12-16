
require("dotenv").config();

const mongoose = require("mongoose");

const migrate = async () => {
    try {
        const email = process.argv[2]?.trim().toLowerCase();
        const apply = process.argv.includes("--apply");

        if (!email) {
            throw new Error("Provide the authorized owner's email.");
        }

        await mongoose.connect(process.env.MONGO_URL);

        console.log("MongoDB connected");

        const db = mongoose.connection.db;

        const user = await db.collection("users").findOne({
            email
        });

        if (!user) {
            throw new Error("User account not found");
        }

        console.log("Target owner:", user.email);

        const collections = [
            "incomes",
            "expenses",
            "budgets"
        ];

        // Match records without an assigned owner
        const filter = {
            user: null
        };

        // Preview records
        for (const name of collections) {
            const count = await db.collection(name)
                .countDocuments(filter);

            console.log(`${name}: ${count} unassigned records`);
        }

        if (!apply) {
            console.log("Preview complete. No data modified.");
            return;
        }

        const budgets = db.collection("budgets");

        // Check for conflicting monthly budgets
        const conflicts = await budgets.aggregate([
            {
                $match: {
                    $or: [
                        { user: null },
                        { user: user._id }
                    ]
                }
            },
            {
                $group: {
                    _id: "$month",
                    count: { $sum: 1 }
                }
            },
            {
                $match: {
                    count: { $gt: 1 }
                }
            }
        ]).toArray();

        if (conflicts.length > 0) {
            throw new Error(
                "Conflicting monthly budgets found. Migration stopped."
            );
        }

        // Assign ownership
        for (const name of collections) {
            const result = await db.collection(name).updateMany(
                filter,
                {
                    $set: {
                        user: user._id
                    }
                }
            );

            console.log(
                `${name}: ${result.modifiedCount} records migrated`
            );
        }

        // Create the new user-specific unique index
        await budgets.createIndex(
            { user: 1, month: 1 },
            { unique: true }
        );

        // Remove the old globally unique month index
        const indexes = await budgets.indexes();

        for (const index of indexes) {
            if (
                index.unique &&
                Object.keys(index.key).length === 1 &&
                index.key.month === 1
            ) {
                await budgets.dropIndex(index.name);

                console.log(
                    "Removed old index:", index.name
                );
            }
        }

        // Verify migration
        for (const name of collections) {
            const remaining = await db.collection(name)
                .countDocuments(filter);

            console.log(
                `${name}: ${remaining} unassigned records remaining`
            );
        }

        console.log("Migration completed successfully");

    } catch (error) {
        console.error("Migration failed:", error.message);
        process.exitCode = 1;

    } finally {
        await mongoose.disconnect();
    }
};

migrate();
