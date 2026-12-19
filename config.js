const path = require('path');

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

        'appium:app': path.join(
            __dirname,
            'apps',
            'test.apk'
        ),

        'appium:noReset': true,
        'appium:adbExecTimeout': 120000,
        'appium:newCommandTimeout': 120
    },

    credentials: {
        email: process.env.TEST_EMAIL,
        password: process.env.TEST_PASSWORD
    }
};
