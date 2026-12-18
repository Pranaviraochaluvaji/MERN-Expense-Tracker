import pytest
import requests

from config.settings import API_URL, TIMEOUT

pytestmark = pytest.mark.regression


@pytest.fixture
def income_data():
    return {
        "title": "Automation Salary",
        "amount": 25000,
        "date": "2026-12-01",
        "category": "salary",
        "description": "Automated income test"
    }


def add_income(headers, data):
    return requests.post(
        f"{API_URL}/add-income",
        json=data,
        headers=headers,
        timeout=TIMEOUT
    )


def get_incomes(headers):
    return requests.get(
        f"{API_URL}/get-incomes",
        headers=headers,
        timeout=TIMEOUT
    )


@pytest.fixture
def created_income(auth_headers, income_data):
    response = add_income(auth_headers, income_data)
    assert response.status_code in (200, 201)

    response = get_incomes(auth_headers)
    assert response.status_code == 200

    records = response.json()
    assert len(records) == 1

    return records[0]


def test_add_income(auth_headers, income_data):
    response = add_income(auth_headers, income_data)
    assert response.status_code in (200, 201)

    response = get_incomes(auth_headers)
    assert response.status_code == 200

    records = response.json()
    assert len(records) == 1
    assert records[0]["title"] == income_data["title"]
    assert records[0]["amount"] == 25000


def test_get_incomes(auth_headers, created_income):
    response = get_incomes(auth_headers)

    assert response.status_code == 200
    assert isinstance(response.json(), list)
    assert len(response.json()) == 1
    assert response.json()[0]["_id"] == created_income["_id"]


def test_update_income(auth_headers, created_income, income_data):
    income_id = created_income["_id"]
    income_data["amount"] = 30000

    response = requests.put(
        f"{API_URL}/update-income/{income_id}",
        json=income_data,
        headers=auth_headers,
        timeout=TIMEOUT
    )

    assert response.status_code == 200

    response = get_incomes(auth_headers)
    assert response.status_code == 200
    assert response.json()[0]["amount"] == 30000


def test_delete_income(auth_headers, created_income):
    income_id = created_income["_id"]

    response = requests.delete(
        f"{API_URL}/delete-income/{income_id}",
        headers=auth_headers,
        timeout=TIMEOUT
    )

    assert response.status_code == 200

    response = get_incomes(auth_headers)
    assert response.status_code == 200
    assert response.json() == []


@pytest.mark.parametrize("amount", [-100, 0, 0.009, "abc"])
def test_invalid_income_amount(auth_headers, income_data, amount):
    income_data["amount"] = amount

    response = add_income(auth_headers, income_data)

    assert response.status_code == 400


def test_minimum_valid_amount(auth_headers, income_data):
    income_data["amount"] = 0.01

    response = add_income(auth_headers, income_data)

    assert response.status_code in (200, 201)


def test_missing_title(auth_headers, income_data):
    del income_data["title"]

    response = add_income(auth_headers, income_data)

    assert response.status_code == 400


def test_invalid_date(auth_headers, income_data):
    income_data["date"] = "invalid-date"

    response = add_income(auth_headers, income_data)

    assert response.status_code == 400


@pytest.mark.security
def test_add_income_without_token(income_data):
    response = add_income({}, income_data)

    assert response.status_code == 401