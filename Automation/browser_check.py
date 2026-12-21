import os
from selenium import webdriver
from selenium.webdriver.edge.service import Service

driver_path = os.path.join(
    os.path.expanduser("~"),
    ".cache",
    "selenium",
    "msedgedriver",
    "win64",
    "159.0.4402.70",
    "msedgedriver.exe"
)

service = Service(executable_path=driver_path)

driver = webdriver.Edge(service=service)

try:
    driver.maximize_window()
    driver.get("about:blank")

    print("Browser launched successfully")
    print("Browser:", driver.capabilities["browserName"])
    print("Version:", driver.capabilities["browserVersion"])

finally:
    driver.quit()