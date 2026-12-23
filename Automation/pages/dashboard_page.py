
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from pages.base_page import BasePage

class DashboardPage(BasePage):

    DASHBOARD = (
        By.XPATH,
        "//*[normalize-space()='Dashboard']"
    )

    HEADING = (
        By.XPATH,
        "//h1[normalize-space()='Financial Overview']"
    )

    SIGN_OUT = (
        By.XPATH,
        "//button[normalize-space()='Sign Out']"
    )

    TOTAL_INCOME = (
        By.CSS_SELECTOR, ".summary-card.income h2"
    )

    TOTAL_EXPENSES = (
        By.CSS_SELECTOR, ".summary-card.expense h2"
    )

    TOTAL_BALANCE = (
        By.CSS_SELECTOR, ".summary-card.balance h2"
    )

    SAVINGS_RATE = (
        By.CSS_SELECTOR, ".summary-card.savings h2"
    )

    def is_loaded(self):
        return self.find(self.DASHBOARD).is_displayed()

    def navigate(self):
        self.click(self.DASHBOARD)

    def is_overview_loaded(self):
        return self.find(self.HEADING).is_displayed()

    def logout(self):
        self.click(self.SIGN_OUT)

    def get_total_income(self):
        return self.get_text(self.TOTAL_INCOME)

    def get_total_expenses(self):
        return self.get_text(self.TOTAL_EXPENSES)

    def get_total_balance(self):
        return self.get_text(self.TOTAL_BALANCE)

    def get_savings_rate(self):
        return self.get_text(self.SAVINGS_RATE)

    def wait_for_value(self, locator, expected):
        self.wait.until(
            EC.text_to_be_present_in_element(
                locator, expected
            )
        )