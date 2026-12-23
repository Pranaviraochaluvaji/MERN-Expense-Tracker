
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from pages.base_page import BasePage


class AnalyticsPage(BasePage):

    NAVIGATION = (
        By.XPATH,
        "//*[normalize-space()='Analytics']"
    )

    HEADING = (
        By.XPATH,
        "//h1[normalize-space()='Financial Analytics']"
    )

    MONTH = (By.ID, "analytics-month")
    SUMMARY_CARDS = (By.CSS_SELECTOR, ".summary-card")
    CATEGORY_ITEMS = (By.CSS_SELECTOR, ".category-item")
    INSIGHTS = (By.CSS_SELECTOR, ".insight p")

    def navigate(self):
        self.click(self.NAVIGATION)

    def is_loaded(self):
        return self.find(self.HEADING).is_displayed()

    def summary_locator(self, label):
        return (
            By.XPATH,
            "//div[@class='summary-card']"
            f"[span[normalize-space()='{label}']]/h2"
        )

    def get_summary(self, label):
        return self.get_text(self.summary_locator(label))

    def wait_until_ready(self):
        self.wait.until(
            EC.element_to_be_clickable(self.MONTH)
        )

        self.wait.until(
            lambda driver:
            len(driver.find_elements(*self.SUMMARY_CARDS)) == 6
        )

    def get_categories(self):
        categories = {}

        for item in self.driver.find_elements(
            *self.CATEGORY_ITEMS
        ):
            name = item.find_element(
                By.CSS_SELECTOR, ".category-name strong"
            ).text.lower()

            amount = item.find_element(
                By.CSS_SELECTOR, ".category-header > strong"
            ).text

            percentage = item.find_element(
                By.CSS_SELECTOR, ".category-percentage"
            ).text

            categories[name] = {
                "amount": amount,
                "percentage": percentage
            }

        return categories

    def get_chart(self, heading):
        locator = (
            By.XPATH,
            "//div[@class='panel']"
            f"[h2[normalize-space()='{heading}']]//canvas"
        )

        return self.find(locator)

    def get_insights(self):
        return [
            element.text
            for element in self.driver.find_elements(
                *self.INSIGHTS
            )
        ]
