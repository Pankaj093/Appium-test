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

        'appium:deviceName': 'Android Emulator',

        'appium:udid':
            process.env.DEVICE_UDID || 'emulator-5554',

        'appium:app':
            process.env.APP_PATH ||
            path.join(__dirname, 'apps', 'test.apk'),

        'appium:adbExecTimeout': 120000,

        'appium:newCommandTimeout': 120
    }
};
