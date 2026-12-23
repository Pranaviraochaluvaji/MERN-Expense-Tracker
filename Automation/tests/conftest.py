import pytest
import requests
from uuid import uuid4
from utils.db_cleanup import cleanup_test_user
from config.settings import API_URL, TIMEOUT, EDGE_DRIVER_PATH
from selenium import webdriver
from selenium.webdriver.edge.service import Service


@pytest.fixture
def user_data():
    data = {
        "name": "Automation Test User",
        "email": f"qa_{uuid4().hex}@example.com",
        "password": "SpendWise@Test123"
    }

    original_email = data["email"]

    try:
        yield data
    finally:
        cleanup_test_user(original_email)


@pytest.fixture
def registered_user(user_data):
    response = requests.post(
        f"{API_URL}/auth/register",
        json=user_data,
        timeout=60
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


@pytest.fixture
def driver(tmp_path):
    options = webdriver.EdgeOptions()
    options.add_argument("--headless=new")
    options.add_argument("--window-size=1920,1080")

    # Moved before browser initialization so preferences are actually applied
    options.add_experimental_option(
        "prefs",
        {
            "download.default_directory": str(tmp_path.resolve()),
            "download.prompt_for_download": False,
            "download.directory_upgrade": True
        }
    )

    if EDGE_DRIVER_PATH:
        service = Service(executable_path=EDGE_DRIVER_PATH)
        browser = webdriver.Edge(
            service=service,
            options=options
        )
    else:
        browser = webdriver.Edge(options=options)

    try:
         yield browser
    finally:
        browser.quit()