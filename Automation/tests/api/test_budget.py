import pytest
import requests

from config.settings import API_URL, TIMEOUT

pytestmark = pytest.mark.regression


@pytest.fixture
def budget_data():
    return {
        "month": "2026-12",
        "amount": 10000
    }


def set_budget(headers, data):
    return requests.put(
        f"{API_URL}/set-budget",
        json=data,
        headers=headers,
        timeout=TIMEOUT
    )


def get_budget(headers, month):
    return requests.get(
        f"{API_URL}/get-budget/{month}",
        headers=headers,
        timeout=TIMEOUT
    )


@pytest.fixture
def created_budget(auth_headers, budget_data):
    response = set_budget(auth_headers, budget_data)
    assert response.status_code == 200

    return response.json()["budget"]


def test_create_budget(auth_headers, budget_data):
    response = set_budget(auth_headers, budget_data)

    assert response.status_code == 200
    assert response.json()["budget"]["amount"] == 10000
    assert response.json()["budget"]["month"] == "2026-12"


def test_get_budget(auth_headers, created_budget):
    response = get_budget(auth_headers, "2026-12")

    assert response.status_code == 200
    assert response.json()["amount"] == 10000


def test_get_all_budgets(auth_headers, created_budget):
    response = requests.get(
        f"{API_URL}/get-budgets",
        headers=auth_headers,
        timeout=TIMEOUT
    )

    assert response.status_code == 200
    assert len(response.json()) == 1


def test_update_budget(auth_headers, created_budget, budget_data):
    budget_data["amount"] = 15000

    response = set_budget(auth_headers, budget_data)

    assert response.status_code == 200
    assert response.json()["budget"]["amount"] == 15000
    assert response.json()["budget"]["_id"] == created_budget["_id"]

    response = get_budget(auth_headers, "2026-12")
    assert response.status_code == 200
    assert response.json()["amount"] == 15000


def test_delete_budget(auth_headers, created_budget):
    response = requests.delete(
        f"{API_URL}/delete-budget/2026-12",
        headers=auth_headers,
        timeout=TIMEOUT
    )

    assert response.status_code == 200

    response = get_budget(auth_headers, "2026-12")

    assert response.status_code == 200
    assert response.json() is None


@pytest.mark.parametrize("amount", [-100, 0, 0.009, "abc"])
def test_invalid_budget_amount(auth_headers, budget_data, amount):
    budget_data["amount"] = amount

    response = set_budget(auth_headers, budget_data)

    assert response.status_code == 400


def test_minimum_budget_amount(auth_headers, budget_data):
    budget_data["amount"] = 0.01

    response = set_budget(auth_headers, budget_data)

    assert response.status_code == 200
    assert response.json()["budget"]["amount"] == 0.01


@pytest.mark.parametrize("month", ["2026-13", "2026-00", "invalid"])
def test_invalid_month(auth_headers, budget_data, month):
    budget_data["month"] = month

    response = set_budget(auth_headers, budget_data)

    assert response.status_code == 400


def test_month_isolation(auth_headers, created_budget):
    response = set_budget(auth_headers, {
        "month": "2027-01",
        "amount": 20000
    })

    assert response.status_code == 200

    december = get_budget(auth_headers, "2026-12")
    january = get_budget(auth_headers, "2027-01")

    assert december.status_code == 200
    assert january.status_code == 200
    assert december.json()["amount"] == 10000
    assert january.json()["amount"] == 20000


def test_delete_nonexistent_budget(auth_headers):
    response = requests.delete(
        f"{API_URL}/delete-budget/2026-12",
        headers=auth_headers,
        timeout=TIMEOUT
    )

    assert response.status_code == 404


@pytest.mark.security
def test_budget_without_token(budget_data):
    response = set_budget({}, budget_data)

    assert response.status_code == 401