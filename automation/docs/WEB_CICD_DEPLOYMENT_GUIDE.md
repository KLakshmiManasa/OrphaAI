# Phase 7 — Live GitHub Pages Deployment & Selenium E2E Pipeline Guide

## 1. Architecture & Policy Rules
- **Strict Live-Target Rule:** Selenium WebDriver (`automation/config/selenium.config.ts`) requires `BASE_URL` and **explicitly forbids** `localhost`, `127.0.0.1`, `0.0.0.0`, or unapproved preview URLs.
- **Pipeline Stages (`.github/workflows/deploy-and-test.yml`):**
  1. Checkout repository
  2. Install dependencies (`OrphaAI/` & `automation/`)
  3. Build production Expo Web SPA (`npm run build:gh-pages`) with GitHub Pages subpath + `.nojekyll` + `404.html`
  4. Static analysis (`expo lint`, TypeScript strict check, 510-case catalog verification)
  5. Deploy to `gh-pages` branch (`keep_files: true`)
  6. Wait for GitHub Pages propagation
  7. Verify HTTP 200 root HTML, CSS/JS asset availability & `<div id="root">`
  8. Execute 510 Selenium E2E cases in parallel Headless Chrome against `BASE_URL`
  9. Generate HTML (`execution-report.html`, `dashboard.html`), JSON, and Markdown Summary
  10. Generate Excel workbooks (`Automation_Test_Report.xlsx`, `Failed_Test_Cases.xlsx`, `Passed_Test_Cases.xlsx`, `Summary_Report.xlsx`)
  11. Upload all artifacts (30 days retention, `if: always()`)
  12. Publish `# Live GitHub Pages E2E Execution Summary` into `$GITHUB_STEP_SUMMARY`
  13. Archive historical Web QA snapshots (`gh-pages/web-reports/history/build-NNN/`)

---

## 2. Repository Configuration Checklist
- **Settings → Actions → General → Workflow permissions:** Select **Read and write permissions**.
- **Settings → Pages:** Source = `Deploy from a branch`, Branch = `gh-pages` / `/ (root)`.
- **Repository Variables (Optional Settings → Secrets and variables → Actions → Variables):**
  - `ORPHAAI_API_BASE` — Live backend API URL (defaults to `https://orphaai-backend-nebu.onrender.com/api/v1`).
- **Repository Secrets (Optional):**
  - `ORPHAAI_DEMO_EMAIL` / `ORPHAAI_DEMO_PASSWORD` (optional custom QA test account credentials).
  - `GITHUB_TOKEN` (automatically provided by GitHub Actions).

---

## 3. Running Locally Against Live GitHub Pages URL
```bash
cd automation
npm install
# PowerShell:
$env:BASE_URL="https://klakshmimanasa.github.io/OrphaAI/"
npm run web:verify-deploy
npm run web:test:parallel
```
```bash
# macOS / Linux:
BASE_URL=https://klakshmimanasa.github.io/OrphaAI/ npm run web:test:parallel
```

---

## 4. Troubleshooting
- **`POLICY_VIOLATION` on `BASE_URL`:** Ensure `BASE_URL` points to `https://<username>.github.io/<repo>/` (never `localhost`). For explicit external staging URLs, set `ALLOW_PREVIEW_URL=true`.
- **404 on JS/CSS assets on GitHub Pages:** Ensure `OrphaAI/dist/.nojekyll` exists and build used `GITHUB_PAGES_BASE_PATH=/<repo-name>`.
- **Deployment verification timeout:** GitHub Pages CDN can take 10–30s after push; adjust `DEPLOY_WAIT_TIMEOUT_SEC=240` if needed.
