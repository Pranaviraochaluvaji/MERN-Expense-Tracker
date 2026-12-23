
import pytest
import requests

from datetime import date
from decimal import Decimal
from config.settings import API_URL, TIMEOUT
from pages.login_page import LoginPage
from pages.dashboard_page import DashboardPage
from pages.analytics_page import AnalyticsPage
from tests.ui.test_dashboard import financial_data

pytestmark = pytest.mark.ui


def currency_value(text):
    return Decimal(
        text.replace("₹", "")
        .replace(",", "")
        .strip()
    )


@pytest.fixture
def analytics_data(financial_data):

    response = requests.put(
        f"{API_URL}/set-budget",
        headers={
            "Authorization": f"Bearer {financial_data['token']}"
        },
        json={
            "month": date.today().strftime("%Y-%m"),
            "amount": 10000
        },
        timeout=TIMEOUT
    )

    assert response.status_code in (200, 201), response.text

    return financial_data


@pytest.fixture
def analytics_page(analytics_data, driver):

    LoginPage(driver).load()

    driver.execute_script(
        "sessionStorage.setItem('spendwise_token', arguments[0]);",
        analytics_data["token"]
    )

    driver.refresh()

    assert DashboardPage(driver).is_loaded()

    page = AnalyticsPage(driver)
    page.navigate()

    assert page.is_loaded()

    page.wait_until_ready()

    page.wait.until(
        lambda driver:
        page.get_summary("Savings Rate") == "87.7%"
    )

    return page


# UI_ANA_001
def test_analytics_navigation(analytics_page):

    page = analytics_page

    assert page.is_loaded()
    assert page.find(page.MONTH).is_displayed()

    assert len(
        page.driver.find_elements(*page.SUMMARY_CARDS)
    ) == 6


# UI_ANA_002
def test_monthly_financial_summary(analytics_page):

    page = analytics_page

    assert currency_value(
        page.get_summary("Monthly Income")
    ) == 32500

    assert currency_value(
        page.get_summary("Monthly Expenses")
    ) == 4000

    assert currency_value(
        page.get_summary("Net Balance")
    ) == 28500

    assert page.get_summary("Savings Rate") == "87.7%"

    assert page.get_summary(
        "Highest Spending Category"
    ).lower() == "groceries"


# UI_ANA_003
def test_category_breakdown(analytics_page):

    page = analytics_page

    categories = page.get_categories()

    assert set(categories) == {
        "groceries", "subscriptions"
    }

    assert currency_value(
        categories["groceries"]["amount"]
    ) == 2500

    assert categories["groceries"]["percentage"] == "62.5%"

    assert currency_value(
        categories["subscriptions"]["amount"]
    ) == 1500

    assert categories["subscriptions"]["percentage"] == "37.5%"


# UI_ANA_004
def test_financial_charts(analytics_page):

    page = analytics_page

    chart_headings = [
        "Expense Distribution",
        "Income vs Expenses",
        "Daily Financial Trends"
    ]

    for heading in chart_headings:

        chart = page.get_chart(heading)

        assert chart.is_displayed()
        assert chart.size["width"] > 0
        assert chart.size["height"] > 0

        page.wait.until(
            lambda driver: driver.execute_script(
                """
                const canvas = arguments[0];
                const ctx = canvas.getContext('2d');
                const pixels = ctx.getImageData(
                    0, 0, canvas.width, canvas.height
                ).data;

                for (let i = 3; i < pixels.length; i += 4) {
                    if (pixels[i] > 0) return true;
                }

                return false;
                """,
                chart
            )
        )


# UI_ANA_005
def test_smart_spending_insights(analytics_page):

    page = analytics_page

    insights = " ".join(page.get_insights()).lower()

    assert (
        "groceries accounts for 62.5% "
        "of your monthly expenses."
    ) in insights

    assert (
        "you have saved 87.7% of your monthly income."
    ) in insights

    assert "you have utilized 40.0%" in insights
    assert "10,000.00" in insights

    assert (
        "your average expense transaction is"
    ) in insights

    assert "2,000.00" in insights
