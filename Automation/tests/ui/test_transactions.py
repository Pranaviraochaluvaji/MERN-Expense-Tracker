import csv
import pytest

from selenium.webdriver.support.ui import WebDriverWait
from pages.login_page import LoginPage
from pages.dashboard_page import DashboardPage
from pages.transactions_page import TransactionsPage
from tests.ui.test_dashboard import financial_data

pytestmark = pytest.mark.ui


@pytest.fixture
def transactions_page(financial_data, driver):

    LoginPage(driver).load()

    driver.execute_script(
        "sessionStorage.setItem('spendwise_token', arguments[0]);",
        financial_data["token"]
    )

    driver.refresh()

    assert DashboardPage(driver).is_loaded()

    page = TransactionsPage(driver)
    page.navigate()

    assert page.is_loaded()

    page.wait_for_count(4)

    return page


# UI_TXN_001
def test_transaction_listing(transactions_page):

    page = transactions_page

    assert page.is_loaded()

    assert set(page.get_titles()) == {
        "QA Salary",
        "QA Freelance",
        "QA Groceries",
        "QA Internet"
    }

    assert page.get_record_count() == "4 of 4 records"


# UI_TXN_002
def test_transaction_search(transactions_page):

    page = transactions_page

    page.search("salary")
    page.wait_for_count(1)

    assert page.get_titles() == ["QA Salary"]

    page.reset_filters()
    page.wait_for_count(4)

    assert page.get_record_count() == "4 of 4 records"


# UI_TXN_003
def test_transaction_type_filter(transactions_page):

    page = transactions_page

    page.filter_type("income")
    page.wait_for_count(2)

    assert set(page.get_titles()) == {
        "QA Salary", "QA Freelance"
    }

    page.filter_type("expense")

    page.wait.until(
        lambda driver: set(page.get_titles()) == {
            "QA Groceries", "QA Internet"
        }
    )

    assert page.get_record_count() == "2 of 4 records"


# UI_TXN_004
def test_transaction_category_filter(transactions_page):

    page = transactions_page

    page.filter_category("groceries")
    page.wait_for_count(1)

    assert page.get_titles() == ["QA Groceries"]


# UI_TXN_005
def test_transaction_amount_sorting(transactions_page):

    page = transactions_page

    highest_first = [
        "QA Salary",
        "QA Freelance",
        "QA Groceries",
        "QA Internet"
    ]

    page.sort_by("highest")

    page.wait.until(
        lambda driver: page.get_titles() == highest_first
    )

    assert page.get_titles() == highest_first

    page.sort_by("lowest")

    page.wait.until(
        lambda driver:
        page.get_titles() == highest_first[::-1]
    )

    assert page.get_titles() == highest_first[::-1]


# UI_TXN_006
def test_transaction_csv_export(transactions_page, tmp_path):

    page = transactions_page

    page.filter_type("expense")
    page.wait_for_count(2)

    page.driver.execute_cdp_cmd(
        "Browser.setDownloadBehavior",
        {
            "behavior": "allow",
            "downloadPath": str(tmp_path.resolve())
        }
    )

    page.export_csv()

    csv_file = tmp_path / "SpendWise-Transactions.csv"

    WebDriverWait(page.driver, 30).until(
        lambda driver:
        csv_file.exists() and csv_file.stat().st_size > 0
    )

    with csv_file.open(
        encoding="utf-8-sig", newline=""
    ) as file:

        reader = csv.DictReader(file)
        records = list(reader)

        assert reader.fieldnames == [
            "Title",
            "Type",
            "Category",
            "Amount (INR)",
            "Date",
            "Description"
        ]

    assert len(records) == 2

    assert all(
        row["Type"] == "expense" for row in records
    )

    assert {
        row["Title"]: float(row["Amount (INR)"])
        for row in records
    } == {
        "QA Groceries": 2500,
        "QA Internet": 1500
    }