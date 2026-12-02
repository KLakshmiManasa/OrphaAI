# OrphaAI Android Mobile — Node.js Appium E2E Testing Suite

End-to-end Appium (`UiAutomator2` + `WebdriverIO`) mobile test automation suite and native Node.js (`exceljs`) Excel analysis report generator for the **OrphaAI Android App** (`com.orphaai.app`).

---

## Folder Structure (`appium-tests/`)

```text
appium-tests/
├── package.json                               # Node.js dependencies (appium, webdriverio, exceljs)
├── generate-excel-report.js                   # Node.js Excel analysis report builder
├── README.md                                  # Setup & Android execution instructions
├── helpers/
│   └── mobilePage.js                          # UiAutomator2 Page Object helpers using React Native testIDs
├── tests/
│   └── android-e2e-suite.js                   # 18-case Android E2E test suite across all mobile tabs & modals
└── reports/
    ├── latest-results.json                    # Real-time Appium execution summary
    └── Appium_Android_E2E_Test_Report.xlsx    # Multi-sheet Excel analysis report
```

---

## Prerequisites

1. **Install dependencies & UiAutomator2 driver:**
   ```bash
   cd appium-tests
   npm install
   npx appium driver install uiautomator2@3.9.6
   ```
2. **Connect a target Android device or start an Emulator (`adb devices` must list a `device`):**
   - **Emulator:** Create & start an AVD in Android Studio (`10.0.2.2` connects automatically to local Flask `5000` and Ollama `11434`).
   - **Physical Phone:** Enable **Developer Options → USB Debugging** and plug in via USB (or build & install the APK via `cd OrphaAI && npx expo run:android`).
3. **Ensure Flask backend (`port 5000`) and Ollama (`port 11434`, `orpha-ai`) are running.**

---

## Running the Android E2E Suite & Generating Excel Reports

```bash
# Terminal 1: Start Appium server
cd appium-tests
npm run appium:start

# Terminal 2: Execute the complete Android E2E suite + auto-generate Excel report
cd appium-tests
npm test

# Optional: Install a specific APK file before running
$env:APPIUM_APP_PATH="..\OrphaAI\android\app\build\outputs\apk\debug\app-debug.apk"
npm test

# Regenerate Excel workbook directly from reports/latest-results.json
npm run report:excel
```

---

## Generated Excel Report (`reports/Appium_Android_E2E_Test_Report.xlsx`)

- **Executive Summary**: Run timestamp, device UDID, total passed/failed counts, pass rate %, durations, and per-category breakdown.
- **Android E2E Results**: Full test matrix (`TC-APP-001` – `TC-APP-018`) with module, priority, status, duration (`ms`), and observed outcome.
- **Mobile Feature Coverage**: Coverage mapping across Home & Bottom Tabs, Auth & Security, Repurposing Predictor, Tri-Partite Network, Drug/Disease Libraries, and Ollama Chatbot UI.
- **Device & Environment**: UiAutomator2 engine, Appium endpoint, package name (`com.orphaai.app`), emulator networking (`10.0.2.2`), and host OS.
