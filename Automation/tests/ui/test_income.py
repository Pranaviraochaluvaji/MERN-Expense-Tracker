
import pytest

from pages.login_page import LoginPage
from pages.dashboard_page import DashboardPage
from pages.income_page import IncomePage

pytestmark = pytest.mark.ui


@pytest.fixture
def income_page(registered_user , driver):
    login = LoginPage(driver)
    login.load()

    credentials = registered_user["credentials"]

    login.login(
        credentials["email"],
        credentials["password"]
    )

    assert DashboardPage(driver).is_loaded()

    page = IncomePage(driver)
    page.navigate()

    assert page.is_loaded()

    return page


# UI_INC_001
def test_income_page_navigation(income_page):
    assert income_page.is_loaded()


# UI_INC_002
def test_income_empty_state(income_page):
    assert income_page.is_empty()


# UI_INC_003
def test_income_form_fields(income_page):
    fields = [
        income_page.TITLE,
        income_page.AMOUNT,
        income_page.DATE,
        income_page.CATEGORY,
        income_page.DESCRIPTION,
        income_page.ADD_BUTTON
    ]

    for field in fields:
        assert income_page.find(field).is_displayed()


# UI_INC_004
def test_income_category_options(income_page):
    categories = income_page.get_categories()

    expected = [
        "Select income category",
        "Salary",
        "Freelancing",
        "Investments",
        "Stocks",
        "Bitcoin",
        "Bank Transfer",
        "YouTube",
        "Other"
    ]

    assert categories == expected


# UI_INC_005
def test_add_valid_income(income_page):
    income_page.create_sample_income()

    assert income_page.income_exists("QA Salary")

    assert "25,000.00" in income_page.get_income_amount(
        "QA Salary"
    )


# UI_INC_006
def test_multiple_income_amounts(income_page):
    income_page.create_sample_income(
        "QA Salary", 25000
    )

    assert income_page.income_exists("QA Salary")

    income_page.create_sample_income(
        "QA Freelance", 7500, "Freelancing"
    )

    assert income_page.income_exists("QA Freelance")

    assert "25,000.00" in income_page.get_income_amount(
        "QA Salary"
    )

    assert "7,500.00" in income_page.get_income_amount(
        "QA Freelance"
    )


# UI_INC_007
def test_edit_income(income_page):
    income_page.create_sample_income()

    assert income_page.income_exists("QA Salary")

    income_page.edit_income(
        "QA Salary", "Updated Salary", 30000
    )

    assert income_page.income_exists("Updated Salary")

    assert "30,000.00" in income_page.get_income_amount(
        "Updated Salary"
    )


# UI_INC_008
def test_delete_income(income_page):
    income_page.create_sample_income()

    assert income_page.income_exists("QA Salary")

    income_page.delete_income("QA Salary")

    assert income_page.is_empty()


# UI_INC_009
def test_negative_income_amount(income_page):
    income_page.create_sample_income(
        "Invalid Income", -500
    )

    assert income_page.get_error_message() == (
        "Please enter an amount greater than zero."
    )

    assert income_page.is_empty()


# UI_INC_010
def test_empty_income_form(income_page):
    income_page.submit_empty_form()

    assert income_page.get_error_message() == (
        "Please enter an income title."
    )

    assert income_page.is_empty()
