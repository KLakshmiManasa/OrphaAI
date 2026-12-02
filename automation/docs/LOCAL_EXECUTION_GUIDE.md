# Local Execution Guide (Windows / macOS / Linux)

## 1. Prerequisites
- **Node.js 20+** and **npm**
- **JDK 17** (`JAVA_HOME` configured) for Gradle APK builds
- **Android SDK** (`ANDROID_HOME` configured) with `platform-tools` (`adb`) and an Android Emulator (`API 33/34`) or physical USB-debugging phone
- **Python 3.11+** to run the local Flask backend (`backend/backend/app.py`) on port `5000`

## 2. Build & Install Standalone APK Locally
```bash
cd OrphaAI
npm install --legacy-peer-deps
# Optional if android/ is already generated:
cd android
# Linux/macOS:
EXPO_PUBLIC_API_BASE=http://10.0.2.2:5000/api/v1 ./gradlew assembleRelease -PreactNativeArchitectures=x86_64
# Windows PowerShell:
$env:EXPO_PUBLIC_API_BASE="http://10.0.2.2:5000/api/v1"; .\gradlew.bat assembleRelease -PreactNativeArchitectures=x86_64
```
Install APK onto running emulator (`adb devices` must show `device`):
```bash
adb install -r app/build/outputs/apk/release/app-release.apk
```

## 3. Install Framework & Appium UiAutomator2 Driver
```bash
cd automation
npm install
npm run appium:install
npm run test:dry-validate
```

## 4. Start Services & Execute Tests
**Terminal 1 — Flask Backend:**
```bash
cd backend/backend
python app.py
```

**Terminal 2 — Appium Server:**
```bash
cd automation
npm run appium:start
```

**Terminal 3 — Execute Full 520-Case E2E Suite:**
```bash
cd automation
npm test
```

## 5. Parallel Execution Across Multiple Emulators
Start 2+ emulators (`emulator-5554`, `emulator-5556`) and execute:
```bash
cd automation
ANDROID_UDIDS=emulator-5554,emulator-5556 APPIUM_WORKERS=2 npm run test:parallel
```

## 6. Inspect Generated Outputs (`Test Results/`)
- `Test Results/Excel/Automation_Test_Report.xlsx` (7 worksheets)
- `Test Results/Excel/Passed_Test_Cases.xlsx`, `Failed_Test_Cases.xlsx`, `Execution_Summary.xlsx`
- `Test Results/HTML/execution-report.html`, `dashboard.html`, `trends.html`
- `Test Results/JSON/execution-results.json`
- `Test Results/Summary/summary.md`
- `Test Results/Screenshots/` and `Test Results/Logs/`
