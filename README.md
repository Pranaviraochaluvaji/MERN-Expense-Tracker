
# SpendWise - Personal Finance & Test Automation

[![SpendWise CI](https://github.com/Pranaviraochaluvaji/SpendWise/actions/workflows/ci.yml/badge.svg?branch=feature/spendwise-enhancements)](https://github.com/Pranaviraochaluvaji/SpendWise/actions/workflows/ci.yml)
![Automated Tests](https://img.shields.io/badge/Automated_Tests-124-blue)
![API Tests](https://img.shields.io/badge/API_Tests-70-green)
![UI Tests](https://img.shields.io/badge/UI_Tests-54-green)
![License](https://img.shields.io/badge/License-MIT-yellow)

## Project Overview

SpendWise is an extended MERN-based personal finance management
application featuring financial analytics, monthly budgeting,
secure authentication and a Python-based test automation framework.

The project demonstrates full-stack development, software testing,
requirements traceability, defect management, regression automation
and continuous integration.

## Key Features

- Interactive financial dashboard with INR currency formatting
- Income and expense management with CRUD operations
- Monthly budgeting and spending alerts
- Financial analytics and savings insights
- Transaction search, filtering, sorting and CSV export
- JWT authentication and password recovery
- User-specific data isolation
- Input validation and API error handling

## Application Screenshots

### Financial Dashboard

![Financial Dashboard](docs/screenshots/dashboard.png)

### Income Management

![Income Management](docs/screenshots/income.png)

### Expense Management

![Expense Management](docs/screenshots/expense.png)

### Transaction Management

![Transactions](docs/screenshots/transactions.png)

### Monthly Budget

![Monthly Budget](docs/screenshots/budget.png)

### Financial Analytics

![Financial Analytics](docs/screenshots/analytics.png)


## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Styled Components, Chart.js |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcryptjs |
| Automation | Python, Pytest, Selenium WebDriver, Requests |
| Database Testing | PyMongo |
| Test Reporting | Pytest HTML, JUnit XML |
| Continuous Integration | GitHub Actions |
| Version Control | Git, GitHub |

## Test Automation

The automation framework uses the Page Object Model (POM),
reusable Pytest fixtures, isolated test data and automated reporting.

### API Automation

| Test Module | Tests |
|---|---:|
| API Health | 4 |
| Authentication | 11 |
| Income Management | 12 |
| Expense Management | 12 |
| Monthly Budget | 16 |
| User Data Isolation | 9 |
| Password Reset Validation | 6 |
| **Total** | **70** |

### Selenium UI Automation

| Test Module | Tests |
|---|---:|
| Authentication and Session Management | 9 |
| Income Management | 10 |
| Expense Management | 12 |
| Dashboard | 5 |
| Transactions and CSV Export | 6 |
| Monthly Budget | 7 |
| Financial Analytics | 5 |
| **Total** | **54** |

### Regression Test Results

| Metric | Result |
|---|---:|
| Total automated tests | 124 |
| API tests | 70 |
| Selenium UI tests | 54 |
| Recorded full regression passes | 124 |
| Recorded full regression failures | 0 |
| Recorded full regression pass rate | 100% |
| Full regression execution time | 7m 10.72s |

The full regression result represents a recorded local test run.
Subsequent dependency updates were validated through API and UI
regression runs and targeted retesting.

### Testing Techniques

- Functional testing
- REST API testing
- Selenium UI automation
- Positive and negative testing
- Boundary value analysis
- Regression testing
- Authentication and session testing
- Cross-user data isolation testing
- Database validation
- CSV export validation

### Automation Framework Highlights

- Page Object Model architecture
- Reusable Pytest fixtures
- Unique test account generation
- Dedicated MongoDB test database
- Automated test data cleanup
- Cleanup during normal test failure teardown
- Headless browser execution
- HTML and JUnit XML reporting

## Continuous Integration

GitHub Actions automatically executes the CI workflow on configured
branch pushes and pull requests.

The pipeline includes:

1. Repository checkout
2. Node.js and Python environment setup
3. Dependency installation
4. Frontend production build
5. MongoDB test service initialization
6. Backend startup and readiness verification
7. Automated API regression execution
8. Test report and backend log artifact upload

### First Successful CI Run

| Job | Status | Duration |
|---|---|---|
| Frontend Build Verification | Passed | 23s |
| Automated API Regression | Passed | 1m 6s |

[View GitHub Actions runs](https://github.com/Pranaviraochaluvaji/SpendWise/actions)

Selenium UI automation is currently executed locally.

## QA Documentation

The project includes six structured software testing deliverables.

| Document | Description |
|---|---|
| [Software Requirements Specification](docs/SpendWise_SRS.pdf) | Functional and non-functional requirements |
| [Test Plan](docs/SpendWise_Test_Plan.pdf) | Testing strategy, scope and approach |
| [Test Cases](docs/SpendWise_Test_Cases.xlsx) | Structured test scenarios and expected results |
| [Requirements Traceability Matrix](docs/SpendWise_RTM.xlsx) | Requirement-to-test-case mapping |
| [Defect Report](docs/SpendWise_Defect_Report.xlsx) | Defects, risks and observations |
| [Test Execution Summary](docs/SpendWise_Test_Execution_Summary.pdf) | Recorded regression results |

These documents represent a retrospective QA baseline.

[QA Remediation Update](docs/SpendWise_Remediation_Update.md)
provides subsequent defect, security, regression and CI updates.

## Dependency Security Review

Non-breaking dependency updates were applied and validated
through regression testing.

| Component | Before | After |
|---|---:|---:|
| Backend | 11 | 2 |
| Frontend | 77 | 43 |
| **Total** | **88** | **45** |

The recorded npm audit finding count was reduced by approximately
48.9%. Breaking dependency upgrades were deferred to avoid
introducing unverified compatibility issues.

## Project Structure

```text
SpendWise/
|-- .github/
|   `-- workflows/
|       `-- ci.yml
|-- Frontend/
|-- Backend/
|-- Automation/
|   |-- config/
|   |-- pages/
|   |-- tests/
|   |   |-- api/
|   |   `-- ui/
|   |-- utils/
|   |-- requirements.txt
|   `-- pytest.ini
|-- docs/
|-- .gitattributes
|-- .gitignore
|-- README.md
`-- LICENSE
```

## Local Setup

### Prerequisites

- Git
- Node.js 24
- Python 3.13
- MongoDB Community Server
- Microsoft Edge and compatible WebDriver for UI testing

### Clone the Repository

```bash
git clone -b feature/spendwise-enhancements https://github.com/Pranaviraochaluvaji/SpendWise.git
cd SpendWise
```

### Backend Setup

```bash
cd Backend
npm install
```

Create a `.env` file inside the Backend directory:

```env
PORT=5000
MONGO_URL=mongodb://127.0.0.1:27017/expense_tracker
JWT_SECRET=REPLACE_WITH_A_RANDOM_SECRET
FRONTEND_URL=http://localhost:3000
```

Generate a secure JWT secret using:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Replace the JWT_SECRET placeholder with the generated value.

Optional email configuration for password recovery:

```env
EMAIL_USER=YOUR_EMAIL
EMAIL_PASS=YOUR_EMAIL_APP_PASSWORD
```

Start the backend:

```bash
node app.js
```

### Frontend Setup

Open a separate terminal:

```bash
cd Frontend
npm install
npm start
```

Application URL: http://localhost:3000

### Automation Setup

Open another terminal from the project root.

Windows PowerShell:

```powershell
cd Automation
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

### Configure the Test Environment

Create `Backend/.env.test`:

```env
PORT=5001
MONGO_URL=mongodb://127.0.0.1:27017/expense_tracker_test
JWT_SECRET=REPLACE_WITH_A_SEPARATE_RANDOM_SECRET
FRONTEND_URL=http://localhost:3001
NODE_ENV=test
```

Use a separate generated JWT secret for the test environment.

Start the test backend from the Backend directory:

```powershell
node --env-file=.env.test app.js
```

Start the test frontend from the Frontend directory:

```powershell
$env:PORT="3001"
$env:REACT_APP_API_URL="http://localhost:5001/api/v1/"
npm.cmd start
```

Always use the dedicated test database when executing automation.
Never commit environment files, credentials or generated secrets.

### Run Automated Tests

From the Automation directory with the virtual environment active:

Run API tests:

```powershell
python -m pytest tests/api/ -v
```

Run Selenium UI tests:

```powershell
python -m pytest tests/ui/ -v
```

Run the complete regression suite with HTML reporting:

```powershell
python -m pytest tests/ -v --html=reports/full_regression_report.html --self-contained-html
```

If automatic WebDriver discovery is unavailable, configure a compatible
Microsoft Edge WebDriver executable:

```powershell
$env:EDGE_DRIVER_PATH="C:\path\to\msedgedriver.exe"
```

## Known Limitations

- Remaining dependency security findings require further remediation.
- Intermittent local authentication latency requires investigation.
- Income form failure-path retesting remains pending.
- Password recovery email delivery is not covered by automated
  end-to-end tests.
- Selenium UI execution is not yet integrated into GitHub Actions.
- Automated test counts do not represent measured code coverage.

## Project Status

Core application features, 124 automated tests, QA documentation,
test data cleanup and CI integration are implemented.

SpendWise is a portfolio and learning project, not a
production-certified financial application.

## Acknowledgements

Extended from the original open-source
[Expense Tracker](https://github.com/Koooowal/expense-tracker).

The original MIT license and attribution are retained.
This repository includes additional application enhancements,
test automation, QA documentation and CI configuration.

## Project Contributors

SpendWise is a collaborative project developed and enhanced by:

- [Pranavi Rao Chaluvaji](https://github.com/Pranaviraochaluvaji)
- [Manvitha Yamsani](https://github.com/Yamsanimanvitha)

This project demonstrates collaborative software development,
test automation, quality assurance and continuous integration.


## License

Distributed under the [MIT License](LICENSE).
