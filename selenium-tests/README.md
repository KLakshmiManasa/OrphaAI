# OrphaAI Web Application — Node.js Selenium E2E Testing Suite

End-to-end Selenium WebDriver automation suite and native Node.js Excel analysis report generator for the **OrphaAI Web Application** (`http://localhost:8081`).

---

## Folder Structure (`selenium-tests/`)

```text
selenium-tests/
├── package.json                               # Node.js dependencies (selenium-webdriver, exceljs) & npm scripts
├── generate-excel-report.js                   # Pure Node.js Excel workbook builder (ExcelJS)
├── README.md                                  # Setup & execution instructions
├── tests/
│   ├── e2e-suite.js                           # Complete 22-test E2E suite across all screens & Ollama chatbot
│   └── login-tests.js                         # LoginPage Page Object Model & focused auth tests
└── reports/
    ├── latest-results.json                    # Real-time structured Selenium execution log
    └── Selenium_Web_E2E_Test_Report.xlsx      # Multi-sheet Excel analysis report from live execution
```

---

## Setup & Prerequisites

1. Ensure the Flask backend (`http://127.0.0.1:5000`), Ollama (`http://127.0.0.1:11434` with `orpha-ai`), and Expo Web (`http://localhost:8081`) are running.
2. Install Node.js dependencies inside `selenium-tests/`:
   ```bash
   cd selenium-tests
   npm install
   ```

---

## Running the End-to-End Tests & Generating Excel Reports

```bash
# Run the complete 22-test Selenium E2E suite (headless Chrome) + auto-generate Excel report
npm test

# Run with visible browser window (PowerShell)
$env:HEADLESS="false"; npm test

# Regenerate the Excel workbook directly from reports/latest-results.json
npm run report:excel

# Run focused Auth/Login tests
npm run test:login
```

---

## Generated Excel Report (`reports/Selenium_Web_E2E_Test_Report.xlsx`)

Built directly from live Chrome WebDriver test results using `exceljs`:
- **Executive Summary**: Run timestamp, target URLs, total passed/failed counts, pass rate %, total/min/avg/max durations, and per-category breakdown.
- **E2E Test Results**: Detailed matrix of every executed test case (`TC-E2E-001` – `TC-E2E-022`), priority, status badge, exact duration (`ms`), and observed outcome.
- **Feature Coverage**: Application workflow coverage across Home & Responsive Shell, Auth & Security, Repurposing Predictor, Interaction Network, Drug/Disease Libraries, and Ollama Chatbot UI.
- **Environment & Runtime**: Browser version, Node.js runtime, viewport sizes (`1440x900` & `390x844`), and execution configuration.
