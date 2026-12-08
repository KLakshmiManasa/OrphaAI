#!/usr/bin/env bash
set -euo pipefail

# Executed inside reactivecircus/android-emulator-runner@v2 on Linux CI.
# All commands run in a single persistent Bash process instead of line-by-line /bin/sh.

APP_PACKAGE="${APP_PACKAGE:-com.orphaai.app}"
APP_ACTIVITY="${APP_ACTIVITY:-.MainActivity}"
APK_PATH="${APK_PATH:-OrphaAI/android/app/build/outputs/apk/release/app-release.apk}"
APK_VERSION="${APK_VERSION:-1.0.0}"
TEST_RESULTS_DIR="${TEST_RESULTS_DIR:-$(pwd)/Test Results}"
APPIUM_HOST="${APPIUM_HOST:-127.0.0.1}"
APPIUM_PORT="${APPIUM_PORT:-4723}"
AUTOMATION_DIR="${AUTOMATION_DIR:-$(pwd)/automation}"
SHARD_INDEX="${SHARD_INDEX:-0}"
SHARD_TOTAL="${SHARD_TOTAL:-1}"
if [ "${SHARD_TOTAL}" -gt 1 ]; then
  LOG_SUFFIX="-shard-${SHARD_INDEX}"
else
  LOG_SUFFIX=""
fi

mkdir -p \
  "${TEST_RESULTS_DIR}/Excel" \
  "${TEST_RESULTS_DIR}/HTML" \
  "${TEST_RESULTS_DIR}/JSON" \
  "${TEST_RESULTS_DIR}/Screenshots" \
  "${TEST_RESULTS_DIR}/Logs" \
  "${TEST_RESULTS_DIR}/Summary"

APPIUM_PID=""
cleanup() {
  if [ -n "${APPIUM_PID}" ] && kill -0 "${APPIUM_PID}" 2>/dev/null; then
    kill "${APPIUM_PID}" 2>/dev/null || true
    wait "${APPIUM_PID}" 2>/dev/null || true
  fi
}
trap cleanup EXIT

echo "=== Stage 7: Verify Emulator Readiness ==="
adb wait-for-device
BOOT_OK=false
for i in $(seq 1 60); do
  if [ "$(adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r\n')" = "1" ]; then
    BOOT_OK=true
    break
  fi
  sleep 2
done
if [ "${BOOT_OK}" != "true" ]; then
  echo "[ERROR] Android emulator did not finish booting (sys.boot_completed != 1)." >&2
  adb devices -l >&2 || true
  exit 2
fi
adb devices -l

echo "=== Stage 8: Install APK & Verify App Launch ==="
if [ ! -f "${APK_PATH}" ]; then
  echo "[ERROR] Built APK missing at: ${APK_PATH}" >&2
  exit 2
fi
adb install -r "${APK_PATH}"
if ! adb shell pm list packages | grep -q "${APP_PACKAGE}"; then
  echo "[ERROR] Package ${APP_PACKAGE} missing after adb install." >&2
  exit 2
fi
adb shell am start -W -n "${APP_PACKAGE}/${APP_ACTIVITY}"
sleep 3
echo "Running processes matching ${APP_PACKAGE}:"
adb shell pidof "${APP_PACKAGE}" || true

echo "=== Stage 9: Start Appium 4 Server ==="
APPIUM_LOG="${TEST_RESULTS_DIR}/Logs/appium-server${LOG_SUFFIX}.log"
(
  cd "${AUTOMATION_DIR}"
  exec ./node_modules/.bin/appium server \
    --address "${APPIUM_HOST}" \
    --port "${APPIUM_PORT}" \
    --relaxed-security \
    --log-timestamp
) > "${APPIUM_LOG}" 2>&1 &
APPIUM_PID=$!
echo "Started Appium server with PID ${APPIUM_PID} (logs: ${APPIUM_LOG})"

echo "=== Stage 10: Verify Appium Health ==="
APPIUM_OK=false
for i in $(seq 1 30); do
  if ! kill -0 "${APPIUM_PID}" 2>/dev/null; then
    echo "[ERROR] Appium process ${APPIUM_PID} exited prematurely." >&2
    cat "${APPIUM_LOG}" >&2 || true
    exit 2
  fi
  if curl -sf "http://${APPIUM_HOST}:${APPIUM_PORT}/status"; then
    echo ""
    echo "Appium server healthy on http://${APPIUM_HOST}:${APPIUM_PORT}"
    APPIUM_OK=true
    break
  fi
  sleep 2
done
if [ "${APPIUM_OK}" != "true" ]; then
  echo "[ERROR] Appium server failed health check at http://${APPIUM_HOST}:${APPIUM_PORT}/status" >&2
  cat "${APPIUM_LOG}" >&2 || true
  exit 2
fi

echo "=== Stages 11-17: Execute Appium E2E Tests, Screenshots, Logs & Reports ==="
export APK_VERSION
export APPIUM_APP_PATH="${APK_PATH}"
export APPIUM_HOST
export APPIUM_PORT
export SHARD_INDEX
export SHARD_TOTAL
export SKIP_HIDE_KEYBOARD="${SKIP_HIDE_KEYBOARD:-true}"
export SKIP_APPIUM_APK_INSTALL="${SKIP_APPIUM_APK_INSTALL:-true}"
export HOST_API_BASE="${HOST_API_BASE:-http://127.0.0.1:5000/api/v1}"
export ORPHAAI_API_BASE="${ORPHAAI_API_BASE:-http://10.0.2.2:5000/api/v1}"

TEST_EXIT=0
if node "${AUTOMATION_DIR}/dist/runners/testRunner.js"; then
  TEST_EXIT=0
else
  TEST_EXIT=$?
fi

echo "=== Capture Final Device Logcat & Stage Pages Bundle ==="
adb logcat -d -t 500 > "${TEST_RESULTS_DIR}/Logs/device-logcat-final${LOG_SUFFIX}.txt" || true

if [ "${SHARD_TOTAL}" -le 1 ]; then
  if [ -f "${TEST_RESULTS_DIR}/JSON/execution-results.json" ]; then
    node "${AUTOMATION_DIR}/dist/runners/publishHistoryCli.js"
  else
    echo "[WARN] execution-results.json not present; skipping GitHub Pages history staging." >&2
  fi
fi

exit "${TEST_EXIT}"
