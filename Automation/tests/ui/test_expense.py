
import pytest

from pages.login_page import LoginPage
from pages.dashboard_page import DashboardPage
from pages.expense_page import ExpensePage

pytestmark = pytest.mark.ui

@pytest.fixture
def expense_page(registered_user, driver):
    login = LoginPage(driver)
    login.load()

    driver.execute_script(
        "sessionStorage.setItem('spendwise_token', arguments[0]);",
        registered_user["token"]
    )

    driver.refresh()

    assert DashboardPage(driver).is_loaded()

    page = ExpensePage(driver)
    page.navigate()

    assert page.is_loaded()

    return page

# UI_EXP_001
def test_expense_page_navigation(expense_page):
    assert expense_page.is_loaded()

# UI_EXP_002
def test_expense_empty_state(expense_page):
    assert expense_page.is_empty()
    assert expense_page.get_transaction_count() == 0
    assert "0.00" in expense_page.get_total_expenses()

# UI_EXP_003
def test_expense_form_fields(expense_page):
    fields = [
        expense_page.TITLE,
        expense_page.AMOUNT,
        expense_page.DATE,
        expense_page.CATEGORY,
        expense_page.DESCRIPTION,
        expense_page.ADD_BUTTON
    ]

    for field in fields:
        assert expense_page.find(field).is_displayed()

# UI_EXP_004
def test_expense_category_options(expense_page):
    expected = [
        "Select expense category",
        "Education",
        "Groceries",
        "Health",
        "Subscriptions",
        "Takeaways",
        "Clothing",
        "Travelling",
        "Other"
    ]

    assert expense_page.get_categories() == expected

# UI_EXP_005
def test_add_valid_expense(expense_page):
    expense_page.create_sample_expense()

    assert expense_page.expense_exists("QA Groceries")

    assert "2,000.00" in expense_page.get_expense_amount(
        "QA Groceries"
    )

    expense_page.wait_for_total("2,000.00")
    assert expense_page.get_transaction_count() == 1

# UI_EXP_006
def test_total_expense_calculation(expense_page):
    expense_page.create_sample_expense(
        "QA Groceries", 2000
    )

    assert expense_page.expense_exists("QA Groceries")

    expense_page.create_sample_expense(
        "QA Internet", 1500, "Subscriptions"
    )

    assert expense_page.expense_exists("QA Internet")

    expense_page.wait_for_total("3,500.00")

    assert "3,500.00" in expense_page.get_total_expenses()
    assert expense_page.get_transaction_count() == 2

# UI_EXP_007
def test_edit_expense(expense_page):
    expense_page.create_sample_expense()

    assert expense_page.expense_exists("QA Groceries")

    expense_page.edit_expense(
        "QA Groceries", "Updated Groceries", 2500
    )

    assert expense_page.expense_exists(
        "Updated Groceries"
    )

    assert "2,500.00" in expense_page.get_expense_amount(
        "Updated Groceries"
    )

    expense_page.wait_for_total("2,500.00")
    assert expense_page.get_transaction_count() == 1

# UI_EXP_008
def test_delete_expense(expense_page):
    expense_page.create_sample_expense()

    assert expense_page.expense_exists("QA Groceries")

    expense_page.delete_expense("QA Groceries")

    assert expense_page.is_empty()
    assert expense_page.get_transaction_count() == 0

    expense_page.wait_for_total("0.00")

# UI_EXP_009
@pytest.mark.parametrize("amount", [-500, 0, 0.009])
def test_invalid_expense_amount(expense_page, amount):
    expense_page.create_sample_expense(
        "Invalid Expense", amount
    )

    assert "Please enter an amount of at least" in (
        expense_page.get_error_message()
    )

    assert expense_page.is_empty()

# UI_EXP_010
def test_empty_expense_form(expense_page):
    expense_page.submit_empty_form()

    assert expense_page.get_error_message() == (
        "Please enter an expense title."
    )

    assert expense_page.is_empty()