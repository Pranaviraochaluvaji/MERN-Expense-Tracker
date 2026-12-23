
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import Select
from pages.base_page import BasePage


class TransactionsPage(BasePage):

    NAVIGATION = (
        By.XPATH,
        "//*[normalize-space()='View Transactions']"
    )

    HEADING = (
        By.XPATH,
        "//h1[normalize-space()='All Transactions']"
    )

    SEARCH = (
        By.CSS_SELECTOR,
        "input[aria-label='Search transactions']"
    )

    TYPE = (By.ID, "transaction-type")
    CATEGORY = (By.ID, "transaction-category")
    SORT = (By.ID, "transaction-sort")

    ROWS = (By.CSS_SELECTOR, "tbody tr")
    TITLES = (By.CSS_SELECTOR, "tbody tr td strong")
    RECORD_COUNT = (By.CSS_SELECTOR, ".record-count")
    EXPORT = (By.CSS_SELECTOR, ".export-btn")
    RESET = (By.CSS_SELECTOR, ".reset-btn")

    def navigate(self):
        self.click(self.NAVIGATION)

    def is_loaded(self):
        return self.find(self.HEADING).is_displayed()

    def search(self, query):
        self.enter_text(self.SEARCH, query)

    def filter_type(self, value):
        Select(self.find(self.TYPE)).select_by_value(value)

    def filter_category(self, value):
        Select(self.find(self.CATEGORY)).select_by_value(value)

    def sort_by(self, value):
        Select(self.find(self.SORT)).select_by_value(value)

    def get_titles(self):
        return [
            element.text
            for element in self.driver.find_elements(*self.TITLES)
        ]

    def wait_for_count(self, count):
        self.wait.until(
            lambda driver:
            len(driver.find_elements(*self.ROWS)) == count
        )

    def get_record_count(self):
        return self.get_text(self.RECORD_COUNT)

    def reset_filters(self):
        self.click(self.RESET)

    def export_csv(self):
        self.click(self.EXPORT)
