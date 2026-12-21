BASE_URL = "http://localhost:5001"
API_URL = f"{BASE_URL}/api/v1"
UI_URL = "http://localhost:3001"
TIMEOUT = 10
UI_TIMEOUT = 15

import os

EDGE_DRIVER_PATH = os.getenv("EDGE_DRIVER_PATH")