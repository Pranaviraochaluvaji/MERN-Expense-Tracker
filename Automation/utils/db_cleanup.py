import re

from pymongo import MongoClient


TEST_DB_NAME = "expense_tracker_test"
TEST_DB_URI = "mongodb://127.0.0.1:27017"


def cleanup_test_user(email):
    if not re.fullmatch(
        r"qa_[a-f0-9]{32}@example\.com", email
    ):
        raise ValueError("Unsafe test email. Cleanup aborted.")

    with MongoClient(
        TEST_DB_URI,
        serverSelectionTimeoutMS=5000
    ) as client:

        db = client[TEST_DB_NAME]

        if db.name != "expense_tracker_test":
            raise RuntimeError("Unsafe database. Cleanup aborted.")

        user = db.users.find_one({
            "email": email,
            "name": {
                "$in": [
                    "Automation Test User",
                    "Second Automation User"
                ]
            }
        })

        if user is None:
            return

        user_id = user["_id"]

        for collection in ["incomes", "expenses", "budgets"]:
            db[collection].delete_many({"user": user_id})

        db.users.delete_one({"_id": user_id})