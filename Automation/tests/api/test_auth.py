import pytest
import requests

from config.settings import API_URL, TIMEOUT


def register(data):
    return requests.post(
        f"{API_URL}/auth/register",
        json=data,
        timeout=TIMEOUT
    )


def login(data):
    return requests.post(
        f"{API_URL}/auth/login",
        json=data,
        timeout=TIMEOUT
    )


def profile(headers=None):
    return requests.get(
        f"{API_URL}/auth/profile",
        headers=headers,
        timeout=TIMEOUT
    )


@pytest.mark.regression
def test_valid_registration(user_data):
    response = register(user_data)

    assert response.status_code == 201

    data = response.json()

    assert data["user"]["email"] == user_data["email"]
    assert data["user"]["name"] == user_data["name"]
    assert data["token"]
    assert "password" not in data["user"]


@pytest.mark.regression
def test_duplicate_email(registered_user):
    response = register(registered_user["credentials"])

    assert response.status_code == 409


@pytest.mark.regression
def test_invalid_email(user_data):
    user_data["email"] = "invalid-email"

    response = register(user_data)

    assert response.status_code == 400


@pytest.mark.regression
def test_short_password(user_data):
    user_data["password"] = "123"

    response = register(user_data)

    assert response.status_code == 400


@pytest.mark.regression
def test_missing_required_fields():
    response = register({})

    assert response.status_code == 400


@pytest.mark.regression
def test_valid_login(registered_user):
    credentials = registered_user["credentials"]

    response = login({
        "email": credentials["email"],
        "password": credentials["password"]
    })

    assert response.status_code == 200
    assert response.json()["token"]
    assert response.json()["user"]["email"] == credentials["email"]


@pytest.mark.security
def test_incorrect_password(registered_user):
    response = login({
        "email": registered_user["credentials"]["email"],
        "password": "IncorrectPassword123"
    })

    assert response.status_code == 401


@pytest.mark.security
def test_unregistered_email(user_data):
    response = login({
        "email": user_data["email"],
        "password": user_data["password"]
    })

    assert response.status_code == 401


@pytest.mark.security
def test_valid_jwt_profile(auth_headers, registered_user):
    response = profile(auth_headers)

    assert response.status_code == 200
    assert response.json()["user"]["id"] == registered_user["user"]["id"]
    assert "password" not in response.json()["user"]


@pytest.mark.security
def test_missing_jwt():
    response = profile()

    assert response.status_code == 401


@pytest.mark.security
def test_invalid_jwt():
    response = profile({
        "Authorization": "Bearer invalid-token"
    })

    assert response.status_code == 401