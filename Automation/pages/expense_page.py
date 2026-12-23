
from datetime import date
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC

from pages.income_page import IncomePage

class ExpensePage(IncomePage):

    NAVIGATION = (
        By.XPATH, "//*[normalize-space()='Expenses']"
    )

    HEADING = (
        By.XPATH, "//*[normalize-space()='Expense Management']"
    )

    TITLE = (By.ID, "expense-title")
    AMOUNT = (By.ID, "expense-amount")
    DATE = (By.ID, "expense-date")
    CATEGORY = (By.ID, "expense-category")
    DESCRIPTION = (By.ID, "expense-description")

    ADD_BUTTON = (
        By.XPATH, "//button[normalize-space()='Add Expense']"
    )

    EMPTY_STATE = (
        By.XPATH, "//*[normalize-space()='No expense records yet']"
    )

    TOTAL_EXPENSES = (
        By.XPATH,
        "//div[@class='summary-text']"
        "[span[normalize-space()='Total Expenses']]/h2"
    )

    TRANSACTION_COUNT = (
        By.XPATH,
        "//div[@class='summary-text']"
        "[span[normalize-space()='Expense Transactions']]/h2"
    )

    def create_sample_expense(
        self, title="QA Groceries", amount=2000,
        category="Groceries"
    ):
        self.add_income(
            title,
            amount,
            date.today().strftime("%d/%m/%Y"),
            category,
            "Automated expense test"
        )

    def expense_exists(self, title):
        return self.income_exists(title)

    def edit_expense(
        self, old_title, new_title, new_amount
    ):
        self.edit_income(
            old_title, new_title, new_amount
        )

    def delete_expense(self, title):
        self.delete_income(title)

    def get_expense_amount(self, title):
        return self.get_income_amount(title)

    def get_total_expenses(self):
        return self.get_text(self.TOTAL_EXPENSES)

    def get_transaction_count(self):
        return int(self.get_text(self.TRANSACTION_COUNT))

    def wait_for_total(self, amount):
        self.wait.until(
            EC.text_to_be_present_in_element(
                self.TOTAL_EXPENSES, amount
            )
        )