# OrphaAI Enterprise Android Appium Automation & CI/CD Framework

Production-grade **TypeScript + Appium 2 (`UiAutomator2`) + WebdriverIO** end-to-end mobile automation framework with **Page Object Model**, **520 data-driven test cases**, **multi-device parallel runner**, **retry mechanism**, **automatic screenshots/logcat capture**, **4 multi-sheet Excel workbooks**, **3 interactive HTML dashboards**, **JSON/Markdown summaries**, **GitHub Actions CI/CD (Stages 1–21)**, and **GitHub Pages historical trend publishing**.

---

## Folder Structure

```text
automation/
├── config/
│   ├── appium.config.ts          # Global endpoints, APK paths, timeouts, retry & SLA thresholds
│   ├── capabilities.ts           # UiAutomator2 Android capabilities builder (single & multi-UDID)
│   └── types.ts                  # Strong TypeScript interfaces for test cases, metrics & history
├── data/
│   ├── testData.json             # Biomedical inputs, SQLi/XSS vectors, malformed & boundary payloads
│   └── testCatalog.ts            # 520 executable test cases across all 20 QA domains
├── docs/
│   ├── LOCAL_EXECUTION_GUIDE.md
│   ├── CICD_EXECUTION_GUIDE.md
│   ├── TROUBLESHOOTING_GUIDE.md
│   └── REPOSITORY_CONFIGURATION_GUIDE.md
├── drivers/
│   └── driverFactory.ts          # Appium remote session factory, ADB device/OS inspection & logcat capture
├── listeners/
│   └── testListener.ts           # Execution lifecycle listener (PASS/FAIL/SKIP/BLOCKED + evidence capture)
├── logs/                         # Runtime worker & execution log mirror
├── pages/
│   ├── BasePage.ts               # Scroll, testID wait/tap/type, bounds, accessibility & viewport helpers
│   ├── HomePage.ts
│   ├── LoginPage.ts
│   ├── PredictPage.ts
│   ├── NetworkPage.ts
│   ├── LibrariesPage.ts
│   ├── ChatbotPage.ts
│   ├── AdminPage.ts
│   └── index.ts
├── reports/
│   ├── metricsCalculator.ts      # Metrics, critical failure rate & >=95% CI quality gate engine
│   ├── excelReportGenerator.ts   # Generates 4 Excel workbooks (7-sheet master + Passed/Failed/Summary)
│   ├── htmlReportGenerator.ts    # Generates execution-report.html, dashboard.html & trends.html
│   ├── jsonAndMarkdownGenerator.ts
│   └── historyManager.ts         # GitHub Pages bundler (reports/latest/ & reports/history/build-NNN/)
├── resources/
│   └── selectors.json            # Verified React Native Android testID registry from OrphaAI/src/
├── runners/
│   ├── testRunner.ts             # Single-device / sharded main Appium E2E runner
│   ├── parallelRunner.ts         # Multi-emulator forked parallel test runner (workerProcess.ts)
│   ├── workerProcess.ts          # Child worker process for parallel execution
│   ├── generateReportsCli.ts     # Re-generate all Excel/HTML/JSON/Markdown reports from JSON
│   ├── publishHistoryCli.ts      # Archive build history and stage gh-pages-site/
│   └── validateCatalog.ts        # Validates all 520 test case definitions & IDs statically
├── screenshots/                  # Runtime failure & milestone screenshots mirror
├── tests/
│   └── executors.ts              # Appium & API test executors mapped to every TestCaseDefinition
├── utils/
│   ├── logger.ts
│   ├── retryHandler.ts
│   └── screenshotUtil.ts
├── package.json
└── tsconfig.json
```

See detailed guides in `automation/docs/`:
- [Local Execution Guide](./docs/LOCAL_EXECUTION_GUIDE.md)
- [CI/CD Execution Guide](./docs/CICD_EXECUTION_GUIDE.md)
- [Troubleshooting Guide](./docs/TROUBLESHOOTING_GUIDE.md)
- [Repository Configuration Guide](./docs/REPOSITORY_CONFIGURATION_GUIDE.md)
