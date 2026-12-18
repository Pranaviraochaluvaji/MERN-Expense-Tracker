import pytest
import requests

from config.settings import API_URL, TIMEOUT

pytestmark = pytest.mark.security


def reset_password(data):
    return requests.post(
        f"{API_URL}/auth/reset-password",
        json=data,
        timeout=TIMEOUT
    )


def test_missing_reset_token():
    response = reset_password({
        "password": "NewPassword@123"
    })

    assert response.status_code == 400


def test_invalid_reset_token():
    response = reset_password({
        "token": "invalid-token",
        "password": "NewPassword@123"
    })

    assert response.status_code == 400


def test_nonexistent_reset_token():
    response = reset_password({
        "token": "a" * 64,
        "password": "NewPassword@123"
    })

    assert response.status_code == 400


def test_missing_new_password():
    response = reset_password({
        "token": "a" * 64
    })

    assert response.status_code == 400


def test_short_new_password():
    response = reset_password({
        "token": "a" * 64,
        "password": "123"
    })

    assert response.status_code == 400


def test_oversized_new_password():
    response = reset_password({
        "token": "a" * 64,
        "password": "a" * 73
    })

    assert response.status_code == 400