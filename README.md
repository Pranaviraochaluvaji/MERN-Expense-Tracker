# SpendWise – Personal Finance & Test Automation

SpendWise is an enhanced MERN-based personal finance management
application with integrated API and UI test automation using Python,
Pytest and Selenium WebDriver.

## Features

- Interactive financial dashboard with INR currency formatting
- Income and expense management with CRUD operations
- Monthly budgeting and spending alerts
- Financial analytics and savings insights
- Transaction search, filtering, sorting and CSV export
- JWT-based authentication and password recovery
- User-specific data isolation
- Input validation and API error handling

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Styled Components, Chart.js |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcrypt |
| Automation | Python, Pytest, Selenium WebDriver, Requests |
| Reporting | Pytest HTML |
| Version Control | Git, GitHub |

## Test Automation

The project includes a Python-based automation framework
using the Page Object Model design pattern.

| Test Module | Passed |
|---|---:|
| API Health | 4 |
| Authentication API | 11 |
| Income API | 12 |
| Expense API | 12 |
| Budget API | 16 |
| User Data Isolation | 9 |
| Password Reset Validation | 6 |
| Login UI | 6 |
| Session Management UI | 3 |
| Total | 79 |

### Test Results

- API tests passed: 70
- Selenium UI tests passed: 9
- Pass rate across completed runs: 100%
- UI suite execution time: 1 minute 19 seconds

### Testing Techniques

- Functional Testing
- REST API Testing
- UI Automation
- Positive and Negative Testing
- Boundary Value Testing
- Regression Testing
- Authentication and Session Testing
- Automated HTML Reporting

## Project Structure

    SpendWise/
    ├── Frontend/
    ├── Backend/
    ├── Automation/
    │   ├── config/
    │   ├── pages/
    │   ├── tests/
    │   │   ├── api/
    │   │   └── ui/
    │   ├── requirements.txt
    │   └── pytest.ini
    ├── README.md
    └── LICENSE

## Project Status

Core financial features and authentication are implemented.
Additional financial UI automation is in progress.

## Acknowledgements

Extended from the original open-source
[Expense Tracker](https://github.com/Koooowal/expense-tracker).

The original MIT license and attribution are retained.

## License

MIT License.
