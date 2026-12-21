from selenium.webdriver.common.by import By
from pages.base_page import BasePage


class DashboardPage(BasePage):

    DASHBOARD = (
        By.XPATH,
        "//*[normalize-space()='Dashboard']"
    )

    SIGN_OUT = (
        By.XPATH,
        "//button[normalize-space()='Sign Out']"
    )

    def is_loaded(self):
        return self.find(self.DASHBOARD).is_displayed()

    def logout(self):
        self.click(self.SIGN_OUT)