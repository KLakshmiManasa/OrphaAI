# Troubleshooting Guide

## 1. `BLOCKED: No Android emulator/device connected via adb devices`
- Ensure `ANDROID_HOME` (or `ANDROID_SDK_ROOT`) points to your Android SDK folder and `%ANDROID_HOME%\platform-tools` is on `PATH`.
- Run `adb devices` to confirm status is `device` (not `offline` or `unauthorized`).
- On physical phones, accept the USB Debugging RSA fingerprint prompt.

## 2. `INFRASTRUCTURE_ERROR: Appium server unreachable at http://127.0.0.1:4723/status`
- Start Appium in a dedicated terminal (`cd automation && npm run appium:start`).
- Confirm UiAutomator2 driver is installed (`npx appium driver list --installed`).

## 3. APK Cannot Reach Local Backend (`Network Error` in Login/Predict)
- Android Emulator reaches host `localhost` via **`10.0.2.2`**, never `127.0.0.1`.
- Ensure `OrphaAI/android/app/src/main/AndroidManifest.xml` has `android:usesCleartextTraffic="true"` (already configured).
- Ensure Flask (`backend/backend/app.py`) listens on `0.0.0.0:5000`.
- When building release APK for emulator testing, export `EXPO_PUBLIC_API_BASE=http://10.0.2.2:5000/api/v1` before running `./gradlew assembleRelease`.

## 4. `UiAutomator2` Session Crashes or Elements Not Found
- Check `Test Results/Screenshots/*_device.png` and `Test Results/Logs/logcat_*.txt`.
- React Native exposes `testID="..."` on Android as `resource-id`. Verify `selectors.json` matches `testID` props in `OrphaAI/src/`.
- Disable emulator window animations (`adb shell settings put global window_animation_scale 0`).

## 5. TypeScript Compilation Errors (`tsc`)
- Run `cd automation && npm install && npm run typecheck`.
- Requires Node 20+ and TypeScript 5.7+.
