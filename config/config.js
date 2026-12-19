const fs = require('fs');

const appPath =
    process.env.APP_PATH || 'C:\\AppiumBuilds\\test.apk';

if (!fs.existsSync(appPath)) {
    throw new Error(
        `APK not found: ${appPath}`
    );
}

module.exports = {

    appium: {
        hostname: '127.0.0.1',
        port: 4723,
        path: '/',
        logLevel: 'info'
    },

    capabilities: {
        platformName: 'Android',

        'appium:automationName': 'UiAutomator2',

        'appium:deviceName': 'Android Device',

        'appium:udid': 'RZCW20LAEDX',

        'appium:app': appPath,

        'appium:noReset': true,

        'appium:adbExecTimeout': 120000,

        'appium:newCommandTimeout': 120
    },

    credentials: {
        email: process.env.TEST_EMAIL,
        password: process.env.TEST_PASSWORD
    }
};
