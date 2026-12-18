import pytest
import requests

from config.settings import API_URL, TIMEOUT

pytestmark = pytest.mark.regression


@pytest.fixture
def expense_data():
    return {
        "title": "Automation Groceries",
        "amount": 2000,
        "date": "2026-12-01",
        "category": "groceries",
        "description": "Automated expense test"
    }


def add_expense(headers, data):
    return requests.post(
        f"{API_URL}/add-expense",
        json=data,
        headers=headers,
        timeout=TIMEOUT
    )


def get_expenses(headers):
    return requests.get(
        f"{API_URL}/get-expenses",
        headers=headers,
        timeout=TIMEOUT
    )


@pytest.fixture
def created_expense(auth_headers, expense_data):
    response = add_expense(auth_headers, expense_data)
    assert response.status_code in (200, 201)

    response = get_expenses(auth_headers)
    assert response.status_code == 200

    records = response.json()
    assert len(records) == 1

    return records[0]


def test_add_expense(auth_headers, expense_data):
    response = add_expense(auth_headers, expense_data)
    assert response.status_code in (200, 201)

    response = get_expenses(auth_headers)
    assert response.status_code == 200

    records = response.json()
    assert len(records) == 1
    assert records[0]["title"] == expense_data["title"]
    assert records[0]["amount"] == 2000


def test_get_expenses(auth_headers, created_expense):
    response = get_expenses(auth_headers)

    assert response.status_code == 200
    assert isinstance(response.json(), list)
    assert len(response.json()) == 1
    assert response.json()[0]["_id"] == created_expense["_id"]


def test_update_expense(auth_headers, created_expense, expense_data):
    expense_id = created_expense["_id"]
    expense_data["amount"] = 3500

    response = requests.put(
        f"{API_URL}/update-expense/{expense_id}",
        json=expense_data,
        headers=auth_headers,
        timeout=TIMEOUT
    )

    assert response.status_code == 200

    response = get_expenses(auth_headers)
    assert response.status_code == 200
    assert response.json()[0]["amount"] == 3500


def test_delete_expense(auth_headers, created_expense):
    expense_id = created_expense["_id"]

    response = requests.delete(
        f"{API_URL}/delete-expense/{expense_id}",
        headers=auth_headers,
        timeout=TIMEOUT
    )

    assert response.status_code == 200

    response = get_expenses(auth_headers)
    assert response.status_code == 200
    assert response.json() == []


@pytest.mark.parametrize("amount", [-100, 0, 0.009, "abc"])
def test_invalid_expense_amount(auth_headers, expense_data, amount):
    expense_data["amount"] = amount

    response = add_expense(auth_headers, expense_data)

    assert response.status_code == 400


def test_minimum_valid_amount(auth_headers, expense_data):
    expense_data["amount"] = 0.01

    response = add_expense(auth_headers, expense_data)

    assert response.status_code in (200, 201)


def test_missing_title(auth_headers, expense_data):
    del expense_data["title"]

    response = add_expense(auth_headers, expense_data)

    assert response.status_code == 400


def test_invalid_date(auth_headers, expense_data):
    expense_data["date"] = "invalid-date"

    response = add_expense(auth_headers, expense_data)

    assert response.status_code == 400


@pytest.mark.security
def test_add_expense_without_token(expense_data):
    response = add_expense({}, expense_data)

    assert response.status_code == 401
