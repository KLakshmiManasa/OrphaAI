# CI/CD Execution Guide (GitHub Actions + GitHub Pages)

## Pipeline Architecture

Two coordinated GitHub Actions workflows automate build, device provisioning, testing, reporting, and Pages publishing:

1. **`.github/workflows/android-e2e.yml`** — Triggered on `push` (`main`/`master`), `pull_request` (`main`/`master`), `schedule` (`0 2 * * *`), and manual `workflow_dispatch`.
   - **Job 1 (`build-android-apk`)**: Stages 1–5 — Checks out code, sets up JDK 17 + Android SDK + Node 20, builds a self-contained `x86_64` APK with `EXPO_PUBLIC_API_BASE=http://10.0.2.2:5000/api/v1`, and uploads the APK artifact.
   - **Job 2 (`android-appium-e2e`)**: Stages 6–21 — Launches local Flask API on `127.0.0.1:5000`, fetches existing `gh-pages` history, boots hardware-accelerated Android Emulator API 34 (`reactivecircus/android-emulator-runner@v2`), installs APK, starts Appium 2 (`UiAutomator2`), executes all **520 test cases**, captures failure screenshots + ADB `logcat` + Appium server logs, generates Excel/HTML/JSON/Markdown reports, uploads 30-day artifacts (`if: always()`), publishes `gh-pages` (`reports/latest/` + `reports/history/build-NNN/`), writes `$GITHUB_STEP_SUMMARY`, and enforces the Quality Gate (`>= 95%` pass rate and `<= 5%` Critical failure rate).

2. **`.github/workflows/deploy-reports.yml`** — Runs automatically after `Android E2E Appium CI & Reporting Pipeline` completes (`workflow_run`) or via manual `workflow_dispatch` to re-sync historical GitHub Pages dashboards and post clickable live URLs into the Step Summary.

## Live Report URL Structure
Once `gh-pages` is enabled in GitHub Repository Settings -> Pages:
- Main Report: `https://<github-username>.github.io/<repository-name>/reports/latest/execution-report.html`
- Dashboard: `https://<github-username>.github.io/<repository-name>/reports/latest/dashboard.html`
- Trends: `https://<github-username>.github.io/<repository-name>/reports/latest/trends.html`
- Build Archive: `https://<github-username>.github.io/<repository-name>/reports/history/build-NNN/execution-report.html`
