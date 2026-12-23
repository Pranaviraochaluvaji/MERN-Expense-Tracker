
import pytest
import requests

from datetime import date
from config.settings import API_URL, TIMEOUT
from pages.login_page import LoginPage
from pages.dashboard_page import DashboardPage
from pages.budget_page import BudgetPage

pytestmark = pytest.mark.ui

def open_budget(driver, user):

    LoginPage(driver).load()

    driver.execute_script(
        "sessionStorage.setItem('spendwise_token', arguments[0]);",
        user["token"]
    )

    driver.refresh()

    assert DashboardPage(driver).is_loaded()

    page = BudgetPage(driver)
    page.navigate()

    assert page.is_loaded()

    page.wait_until_ready()

    return page

@pytest.fixture
def budget_page(registered_user, driver):
    return open_budget(driver, registered_user)

@pytest.fixture
def spending_budget(request, registered_user, driver):

    response = requests.post(
        f"{API_URL}/add-expense",
        headers={
            "Authorization": f"Bearer {registered_user['token']}"
        },
        json={
            "title": "QA Monthly Expense",
            "amount": request.param,
            "date": date.today().isoformat(),
            "category": "groceries",
            "description": "Budget automation test"
        },
        timeout=TIMEOUT
    )

    assert response.status_code in (200, 201), response.text

    page = open_budget(driver, registered_user)

    page.save_budget(10000)

    return page

# UI_BUD_001
def test_budget_navigation(budget_page):

    page = budget_page

    assert page.is_loaded()
    assert page.is_empty()

    assert page.get_summary("Monthly Budget") == "Not Set"
    assert page.get_summary("Budget Utilization") == "N/A"
    assert page.get_status() == "Not Set"

# UI_BUD_002
def test_create_monthly_budget(budget_page):

    page = budget_page

    page.save_budget(10000)

    assert page.get_summary(
        "Monthly Budget"
    ).endswith("10,000.00")

    assert page.get_summary("Budget Utilization") == "0.0%"
    assert page.get_status() == "Within Budget"

# UI_BUD_003
@pytest.mark.parametrize(
    "spending_budget", [4000], indirect=True
)
def test_budget_utilization(spending_budget):

    page = spending_budget

    assert page.get_summary(
        "Amount Spent"
    ).endswith("4,000.00")

    assert page.get_summary(
        "Remaining Budget"
    ).endswith("6,000.00")

    assert page.get_summary("Budget Utilization") == "40.0%"
    assert page.get_progress() == 40
    assert page.get_status() == "Within Budget"

# UI_BUD_004
@pytest.mark.parametrize(
    "spending_budget", [8000], indirect=True
)
def test_budget_warning(spending_budget):

    page = spending_budget

    assert page.get_summary("Budget Utilization") == "80.0%"
    assert page.get_progress() == 80
    assert page.get_status() == "Approaching Limit"

# UI_BUD_005
@pytest.mark.parametrize(
    "spending_budget", [12000], indirect=True
)
def test_budget_exceeded(spending_budget):

    page = spending_budget

    assert page.get_summary("Budget Utilization") == "120.0%"
    assert page.get_status() == "Budget Exceeded"

    remaining = page.get_summary("Remaining Budget")

    assert remaining.startswith("-")
    assert remaining.endswith("2,000.00")

    assert page.get_progress() == 100

# UI_BUD_006

# UI_BUD_006
def test_update_monthly_budget(budget_page):

    page = budget_page

    page.save_budget(10000)
    page.edit_budget(15000)

    assert page.get_summary(
        "Monthly Budget"
    ).endswith("15,000.00")

    page.driver.refresh()

    assert DashboardPage(page.driver).is_loaded()

    page.navigate()

    assert page.is_loaded()

    page.wait_until_ready()

    assert page.get_summary(
        "Monthly Budget"
    ).endswith("15,000.00")


# UI_BUD_007
def test_delete_monthly_budget(budget_page):

    page = budget_page

    page.save_budget(10000)
    page.delete_budget()

    assert page.is_empty()
    assert page.get_summary("Monthly Budget") == "Not Set"
    assert page.get_status() == "Not Set"