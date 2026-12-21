from selenium.webdriver.common.by import By

from pages.base_page import BasePage
from config.settings import UI_URL


class LoginPage(BasePage):

    EMAIL = (By.CSS_SELECTOR, "input[type='email']")
    PASSWORD = (By.CSS_SELECTOR, "input[type='password']")
    SIGN_IN = (By.XPATH, "//button[normalize-space()='Sign In']")
    HEADING = (By.XPATH, "//h1[normalize-space()='Welcome back']")
    FORGOT_PASSWORD = (
        By.XPATH,
        "//button[normalize-space()='Forgot Password?']"
    )

    def load(self):
        self.open(UI_URL)

    def login(self, email, password):
        self.enter_text(self.EMAIL, email)
        self.enter_text(self.PASSWORD, password)
        self.click(self.SIGN_IN)

    def get_heading(self):
        return self.get_text(self.HEADING)