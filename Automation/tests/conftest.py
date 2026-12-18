import pytest
import requests
from uuid import uuid4

from config.settings import API_URL, TIMEOUT


@pytest.fixture
def user_data():
    return {
        "name": "Automation Test User",
        "email": f"qa_{uuid4().hex}@example.com",
        "password": "SpendWise@Test123"
    }


@pytest.fixture
def registered_user(user_data):
    response = requests.post(
        f"{API_URL}/auth/register",
        json=user_data,
        timeout=TIMEOUT
    )

    assert response.status_code == 201

    return {
        "credentials": user_data,
        "user": response.json()["user"],
        "token": response.json()["token"]
    }


@pytest.fixture
def auth_headers(registered_user):
    return {
        "Authorization": f"Bearer {registered_user['token']}"
    }