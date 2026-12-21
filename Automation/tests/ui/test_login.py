import pytest

from selenium.webdriver.common.by import By
from pages.login_page import LoginPage
from pages.dashboard_page import DashboardPage

pytestmark = pytest.mark.ui


def test_login_page_loads(driver):
    page = LoginPage(driver)
    page.load()

    assert page.get_heading() == "Welcome back"


def test_valid_login(driver, registered_user):
    page = LoginPage(driver)
    page.load()

    credentials = registered_user["credentials"]

    page.login(
        credentials["email"],
        credentials["password"]
    )

    dashboard = DashboardPage(driver)

    assert dashboard.is_loaded()


def test_invalid_password(driver, registered_user):
    page = LoginPage(driver)
    page.load()

    page.login(
        registered_user["credentials"]["email"],
        "IncorrectPassword123"
    )

    error = page.find((
        By.XPATH,
        "//*[normalize-space()='Invalid email or password']"
    ))

    assert error.is_displayed()


def test_password_masked(driver):
    page = LoginPage(driver)
    page.load()

    password = page.find(page.PASSWORD)

    assert password.get_attribute("type") == "password"


def test_forgot_password_navigation(driver):
    page = LoginPage(driver)
    page.load()

    page.click(page.FORGOT_PASSWORD)

    heading = page.find((
        By.XPATH,
        "//h1[normalize-space()='Forgot password?']"
    ))

    assert heading.is_displayed()


def test_logout(driver, registered_user):
    page = LoginPage(driver)
    page.load()

    credentials = registered_user["credentials"]

    page.login(
        credentials["email"],
        credentials["password"]
    )

    dashboard = DashboardPage(driver)

    assert dashboard.is_loaded()

    dashboard.logout()

    assert page.get_heading() == "Welcome back"
def test_session_token_created(driver, registered_user):
    page = LoginPage(driver)
    page.load()

    credentials = registered_user["credentials"]
    page.login(
        credentials["email"],
        credentials["password"]
    )

    assert DashboardPage(driver).is_loaded()

    token = driver.execute_script(
        "return sessionStorage.getItem('spendwise_token');"
    )

    assert token is not None
    assert len(token) > 0
def test_session_persistence(driver, registered_user):
    page = LoginPage(driver)
    page.load()

    credentials = registered_user["credentials"]
    page.login(
        credentials["email"],
        credentials["password"]
    )

    dashboard = DashboardPage(driver)
    assert dashboard.is_loaded()

    driver.refresh()

    assert dashboard.is_loaded()
def test_logout_clears_token(driver, registered_user):
    page = LoginPage(driver)
    page.load()

    credentials = registered_user["credentials"]
    page.login(
        credentials["email"],
        credentials["password"]
    )

    dashboard = DashboardPage(driver)
    assert dashboard.is_loaded()

    dashboard.logout()

    assert page.get_heading() == "Welcome back"

    token = driver.execute_script(
        "return sessionStorage.getItem('spendwise_token');"
    )

    assert token is None