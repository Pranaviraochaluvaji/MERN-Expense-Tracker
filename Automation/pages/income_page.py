
from datetime import date

from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.support.ui import Select, WebDriverWait
from selenium.webdriver.support import expected_conditions as EC

from pages.base_page import BasePage
from config.settings import UI_TIMEOUT


class IncomePage(BasePage):

    NAVIGATION = (
        By.XPATH, "//*[normalize-space()='Incomes']"
    )

    HEADING = (
        By.XPATH, "//*[normalize-space()='Income Management']"
    )

    TITLE = (By.ID, "title")
    AMOUNT = (By.ID, "amount")
    DATE = (By.ID, "date")
    CATEGORY = (By.ID, "category")
    DESCRIPTION = (By.ID, "description")

    ADD_BUTTON = (
        By.XPATH, "//button[normalize-space()='Add Income']"
    )

    EMPTY_STATE = (
        By.XPATH, "//*[normalize-space()='No income records yet']"
    )

    ERROR_MESSAGE = (
        By.CSS_SELECTOR, "form .error-message"
    )

    def navigate(self):
        self.click(self.NAVIGATION)

    def is_loaded(self):
        return self.find(self.HEADING).is_displayed()

    def is_empty(self):
        return self.find(self.EMPTY_STATE).is_displayed()

    def select_category(self, category):
        Select(
            self.find(self.CATEGORY)
        ).select_by_visible_text(category)

    def get_categories(self):
        return [
            option.text
            for option in Select(
                self.find(self.CATEGORY)
            ).options
        ]

    def add_income(
        self, title, amount, transaction_date,
        category, description
    ):
        self.enter_text(self.TITLE, title)
        self.enter_text(self.AMOUNT, str(amount))

        date_input = self.find(self.DATE)
        date_input.click()
        date_input.send_keys(Keys.CONTROL, "a")
        date_input.send_keys(transaction_date)
        date_input.send_keys(Keys.TAB)

        self.select_category(category)
        self.enter_text(self.DESCRIPTION, description)
        self.click(self.ADD_BUTTON)

    def create_sample_income(
        self, title="QA Salary", amount=25000,
        category="Salary"
    ):
        self.add_income(
            title,
            amount,
            date.today().strftime("%d/%m/%Y"),
            category,
            "Automated income test"
        )

    def income_locator(self, title):
        return (
            By.XPATH,
            "//div[@class='transaction-info']"
            f"/h3[normalize-space()='{title}']"
        )

    def income_exists(self, title):
        return self.find(
            self.income_locator(title)
        ).is_displayed()

    def edit_income(
        self, old_title, new_title, new_amount
    ):
        self.click((
            By.CSS_SELECTOR,
            f"button[aria-label='Edit {old_title}']"
        ))

        self.enter_text(
            (By.CSS_SELECTOR,
             ".edit-form input[name='title']"),
            new_title
        )

        self.enter_text(
            (By.CSS_SELECTOR,
             ".edit-form input[name='amount']"),
            str(new_amount)
        )

        self.click((
            By.CSS_SELECTOR, ".edit-form .save-btn"
        ))

        WebDriverWait(self.driver, UI_TIMEOUT).until(
            EC.invisibility_of_element_located(
                (By.CSS_SELECTOR, ".edit-form")
            )
        )

    def delete_income(self, title):
        self.click((
            By.CSS_SELECTOR,
            f"button[aria-label='Delete {title}']"
        ))

        alert = WebDriverWait(
            self.driver, UI_TIMEOUT
        ).until(EC.alert_is_present())

        alert.accept()

        WebDriverWait(self.driver, UI_TIMEOUT).until(
            EC.invisibility_of_element_located(
                self.income_locator(title)
            )
        )

    def get_income_amount(self, title):
        locator = (
            By.XPATH,
            "//div[@class='transaction-header']"
            f"[.//h3[normalize-space()='{title}']]"
            "//div[@class='amount']"
        )

        return self.get_text(locator)

    def get_error_message(self):
        return self.get_text(self.ERROR_MESSAGE)

    def submit_empty_form(self):
        self.click(self.ADD_BUTTON)
