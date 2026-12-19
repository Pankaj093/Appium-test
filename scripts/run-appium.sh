#!/usr/bin/env bash

set -euo pipefail

echo "Starting Appium Android Testing"

# Application path
export APP_PATH="$GITHUB_WORKSPACE/apps/test.apk"

# Detect Android emulator
export DEVICE_UDID=$(
    adb devices |
    awk '/^emulator-[0-9]+[[:space:]]+device$/ {
        print $1
        exit
    }'
)

echo "Device: $DEVICE_UDID"
echo "APK: $APP_PATH"

# Verify emulator
if [ -z "$DEVICE_UDID" ]; then
    echo "ERROR: Android emulator not found"
    exit 1
fi

# Verify APK
if [ ! -f "$APP_PATH" ]; then
    echo "ERROR: APK file not found"
    exit 1
fi

# Start Appium server
appium --address 127.0.0.1 --port 4723 \
    > appium.log 2>&1 &

APPIUM_PID=$!

# Cleanup
cleanup() {
    kill "$APPIUM_PID" 2>/dev/null || true
}

trap cleanup EXIT

# Wait for Appium server
ready=false

for i in $(seq 1 30); do

    if curl --fail --silent \
        http://127.0.0.1:4723/status > /dev/null; then
        ready=true
        break
    fi

    sleep 2
done

if [ "$ready" != true ]; then
    echo "ERROR: Appium server did not become ready"
    exit 1
fi

echo "Appium server started successfully"

# Execute automation
node test.js

echo "Appium automation completed"
