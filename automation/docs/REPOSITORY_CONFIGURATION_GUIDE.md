# Repository Configuration Guide

Complete these one-time GitHub repository settings after pushing `.github/workflows/android-e2e.yml` and `.github/workflows/deploy-reports.yml`:

## 1. Enable GitHub Actions Read & Write Permissions
1. Navigate to your GitHub Repository **Settings** → **Actions** → **General**.
2. Scroll to **Workflow permissions**.
3. Select **Read and write permissions** (required for `peaceiris/actions-gh-pages@v4` to push report snapshots to the `gh-pages` branch using `GITHUB_TOKEN`).
4. Click **Save**.

## 2. Enable GitHub Pages Hosting
1. Trigger the `Android E2E Appium CI & Reporting Pipeline` workflow once so the `gh-pages` branch is created automatically.
2. Navigate to **Settings** → **Pages**.
3. Under **Build and deployment**:
   - **Source**: `Deploy from a branch`
   - **Branch**: `gh-pages` / folder `/ (root)`
4. Click **Save**.

## 3. Optional Production Signing Secrets
For release Play Store / keystore signing in Gradle:
- `ANDROID_KEYSTORE_BASE64`
- `ANDROID_KEYSTORE_PASSWORD`
- `ANDROID_KEY_ALIAS`
- `ANDROID_KEY_PASSWORD`

Without custom secrets, `OrphaAI/android/app/build.gradle` automatically signs release APKs with the standard Android debug keystore so automated emulator testing works immediately with zero extra configuration.
