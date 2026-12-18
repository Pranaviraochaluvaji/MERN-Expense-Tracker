import pytest
import requests

from config.settings import BASE_URL, API_URL, TIMEOUT


@pytest.mark.smoke
def test_api_health_status_code():
    response = requests.get(BASE_URL, timeout=TIMEOUT)

    assert response.status_code == 200


@pytest.mark.smoke
def test_api_health_response():
    response = requests.get(BASE_URL, timeout=TIMEOUT)

    assert response.status_code == 200
    data = response.json()

    assert data["status"] == "healthy"
    assert data["message"] == "SpendWise API is running"


@pytest.mark.smoke
def test_api_response_time():
    response = requests.get(BASE_URL, timeout=TIMEOUT)

    assert response.status_code == 200
    assert response.elapsed.total_seconds() < 2


@pytest.mark.security
def test_unauthorized_access():
    response = requests.get(
        f"{API_URL}/get-incomes",
        timeout=TIMEOUT
    )

    assert response.status_code == 401