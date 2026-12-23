
import pytest
import requests

from datetime import date
from config.settings import API_URL, TIMEOUT
from pages.login_page import LoginPage
from pages.dashboard_page import DashboardPage

pytestmark = pytest.mark.ui

@pytest.fixture
def financial_data(registered_user):

    headers = {
        "Authorization": f"Bearer {registered_user['token']}"
    }

    transactions = [
        ("income", "QA Salary", 25000, "salary"),
        ("income", "QA Freelance", 7500, "freelancing"),
        ("expense", "QA Groceries", 2500, "groceries"),
        ("expense", "QA Internet", 1500, "subscriptions")
    ]

    for kind, title, amount, category in transactions:

        response = requests.post(
            f"{API_URL}/add-{kind}",
            headers=headers,
            json={
                "title": title,
                "amount": amount,
                "date": date.today().isoformat(),
                "category": category,
                "description": "Dashboard automation data"
            },
            timeout=TIMEOUT
        )

        assert response.status_code in (200, 201), (
            f"Unable to create {title}: {response.text}"
        )

    return registered_user

def open_dashboard(driver, user):

    LoginPage(driver).load()

    driver.execute_script(
        "sessionStorage.setItem('spendwise_token', arguments[0]);",
        user["token"]
    )

    driver.refresh()

    page = DashboardPage(driver)

    assert page.is_loaded()

    page.navigate()

    assert page.is_overview_loaded()

    return page

@pytest.fixture
def empty_dashboard(registered_user, driver):
    return open_dashboard(driver, registered_user)

@pytest.fixture
def populated_dashboard(financial_data, driver):
    return open_dashboard(driver, financial_data)

# UI_DASH_001
def test_dashboard_navigation(empty_dashboard):

    assert empty_dashboard.is_overview_loaded()

    for locator in [
        empty_dashboard.TOTAL_INCOME,
        empty_dashboard.TOTAL_EXPENSES,
        empty_dashboard.TOTAL_BALANCE,
        empty_dashboard.SAVINGS_RATE
    ]:
        assert empty_dashboard.find(locator).is_displayed()

# UI_DASH_002
def test_empty_dashboard_values(empty_dashboard):

    assert empty_dashboard.get_total_income().endswith("0.00")
    assert empty_dashboard.get_total_expenses().endswith("0.00")
    assert empty_dashboard.get_total_balance().endswith("0.00")

    assert empty_dashboard.get_savings_rate() == "N/A"

# UI_DASH_003
def test_dashboard_income_expense_totals(populated_dashboard):

    page = populated_dashboard

    page.wait_for_value(page.TOTAL_INCOME, "32,500.00")
    page.wait_for_value(page.TOTAL_EXPENSES, "4,000.00")

    assert page.get_total_income().endswith("32,500.00")
    assert page.get_total_expenses().endswith("4,000.00")

# UI_DASH_004
def test_dashboard_balance_calculation(populated_dashboard):

    page = populated_dashboard

    page.wait_for_value(page.TOTAL_BALANCE, "28,500.00")

    assert page.get_total_balance().endswith("28,500.00")

# UI_DASH_005
def test_dashboard_savings_rate(populated_dashboard):

    page = populated_dashboard

    page.wait_for_value(page.SAVINGS_RATE, "87.7%")

    assert page.get_savings_rate() == "87.7%"