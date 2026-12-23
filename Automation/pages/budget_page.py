
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from pages.base_page import BasePage

class BudgetPage(BasePage):

    NAVIGATION = (
        By.XPATH,
        "//*[normalize-space()='Monthly Budget']"
    )

    HEADING = (
        By.XPATH,
        "//h1[normalize-space()='Monthly Budget']"
    )

    MONTH = (By.ID, "budget-month")
    AMOUNT = (By.ID, "budget-amount")
    SAVE = (By.CSS_SELECTOR, "form .save-btn")

    SUCCESS = (By.CSS_SELECTOR, ".success-message")
    STATUS = (By.CSS_SELECTOR, ".budget-alert strong")
    DELETE = (By.CSS_SELECTOR, "button.delete-btn")
    EDIT = (By.CSS_SELECTOR, "button.edit-btn")
    PROGRESS = (By.CSS_SELECTOR, "[role='progressbar']")

    EMPTY_STATE = (
        By.XPATH,
        "//h3[normalize-space()='No budgets created yet']"
    )

    def navigate(self):
        self.click(self.NAVIGATION)

    def is_loaded(self):
        return self.find(self.HEADING).is_displayed()

    def wait_until_ready(self):
        self.wait.until(
            EC.element_to_be_clickable(self.SAVE)
        )

    def save_budget(self, amount):
        self.wait_until_ready()
        self.enter_text(self.AMOUNT, str(amount))
        self.click(self.SAVE)

        self.wait.until(
            EC.text_to_be_present_in_element(
                self.SUCCESS, "saved successfully"
            )
        )

    def get_summary(self, label):
        locator = (
            By.XPATH,
            "//div[@class='summary-card']"
            f"[span[normalize-space()='{label}']]/h2"
        )
        return self.get_text(locator)

    def get_status(self):
        return self.get_text(self.STATUS)

    def get_progress(self):
        return float(
            self.find(self.PROGRESS)
            .get_attribute("aria-valuenow")
        )

    def edit_budget(self, amount):
        self.click(self.EDIT)
        self.save_budget(amount)

    def delete_budget(self):
        self.click(self.DELETE)

        alert = self.wait.until(EC.alert_is_present())
        alert.accept()

        self.wait.until(
            EC.visibility_of_element_located(
                self.EMPTY_STATE
            )
        )

    def is_empty(self):
        return self.find(self.EMPTY_STATE).is_displayed()