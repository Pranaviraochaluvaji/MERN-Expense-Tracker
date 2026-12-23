import pytest
import requests
from uuid import uuid4
from utils.db_cleanup import cleanup_test_user
from config.settings import API_URL, TIMEOUT

pytestmark = pytest.mark.security


@pytest.fixture
def second_user_headers():
    email = f"qa_{uuid4().hex}@example.com"

    try:
        response = requests.post(
            f"{API_URL}/auth/register",
            json={
                "name": "Second Automation User",
                "email": email,
                "password": "SpendWise@Test456"
            },
            timeout=TIMEOUT
        )

        assert response.status_code == 201

        yield {
            "Authorization": f"Bearer {response.json()['token']}"
        }

    finally:
        cleanup_test_user(email)

@pytest.fixture(params=["income", "expense"])
def owner_transaction(request, auth_headers):
    kind = request.param

    data = {
        "title": "Security Test Transaction",
        "amount": 5000,
        "date": "2026-12-01",
        "category": "salary" if kind == "income" else "groceries",
        "description": "User isolation test"
    }

    response = requests.post(
        f"{API_URL}/add-{kind}",
        json=data,
        headers=auth_headers,
        timeout=TIMEOUT
    )

    assert response.status_code in (200, 201)

    response = requests.get(
        f"{API_URL}/get-{kind}s",
        headers=auth_headers,
        timeout=TIMEOUT
    )

    assert response.status_code == 200
    assert len(response.json()) == 1

    return kind, response.json()[0]["_id"], data


def test_cross_user_read(
    owner_transaction, second_user_headers
):
    kind, record_id, data = owner_transaction

    response = requests.get(
        f"{API_URL}/get-{kind}s",
        headers=second_user_headers,
        timeout=TIMEOUT
    )

    assert response.status_code == 200
    assert response.json() == []


def test_cross_user_update(
    owner_transaction, auth_headers, second_user_headers
):
    kind, record_id, data = owner_transaction

    modified_data = {**data, "amount": 99999}

    response = requests.put(
        f"{API_URL}/update-{kind}/{record_id}",
        json=modified_data,
        headers=second_user_headers,
        timeout=TIMEOUT
    )

    assert response.status_code == 404

    response = requests.get(
        f"{API_URL}/get-{kind}s",
        headers=auth_headers,
        timeout=TIMEOUT
    )

    assert response.status_code == 200
    assert response.json()[0]["amount"] == 5000


def test_cross_user_delete(
    owner_transaction, auth_headers, second_user_headers
):
    kind, record_id, data = owner_transaction

    response = requests.delete(
        f"{API_URL}/delete-{kind}/{record_id}",
        headers=second_user_headers,
        timeout=TIMEOUT
    )

    assert response.status_code == 404

    response = requests.get(
        f"{API_URL}/get-{kind}s",
        headers=auth_headers,
        timeout=TIMEOUT
    )

    assert response.status_code == 200
    assert response.json()[0]["_id"] == record_id


@pytest.fixture
def owner_budget(auth_headers):
    response = requests.put(
        f"{API_URL}/set-budget",
        json={"month": "2026-12", "amount": 10000},
        headers=auth_headers,
        timeout=TIMEOUT
    )

    assert response.status_code == 200
    return response.json()["budget"]


def test_cross_user_budget_read(
    owner_budget, second_user_headers
):
    response = requests.get(
        f"{API_URL}/get-budget/2026-12",
        headers=second_user_headers,
        timeout=TIMEOUT
    )

    assert response.status_code == 200
    assert response.json() is None


def test_cross_user_budget_update(
    owner_budget, auth_headers, second_user_headers
):
    response = requests.put(
        f"{API_URL}/set-budget",
        json={"month": "2026-12", "amount": 25000},
        headers=second_user_headers,
        timeout=TIMEOUT
    )

    assert response.status_code == 200
    assert response.json()["budget"]["amount"] == 25000
    assert response.json()["budget"]["_id"] != owner_budget["_id"]

    response = requests.get(
        f"{API_URL}/get-budget/2026-12",
        headers=auth_headers,
        timeout=TIMEOUT
    )

    assert response.status_code == 200
    assert response.json()["amount"] == 10000


def test_cross_user_budget_delete(
    owner_budget, auth_headers, second_user_headers
):
    response = requests.delete(
        f"{API_URL}/delete-budget/2026-12",
        headers=second_user_headers,
        timeout=TIMEOUT
    )

    assert response.status_code == 404

    response = requests.get(
        f"{API_URL}/get-budget/2026-12",
        headers=auth_headers,
        timeout=TIMEOUT
    )

    assert response.status_code == 200
    assert response.json()["amount"] == 10000