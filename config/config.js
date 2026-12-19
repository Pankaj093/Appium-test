
module.exports = {
    appium: {
        hostname: '127.0.0.1',
        port: 4723,
        path: '/'
    },

    capabilities: {
        platformName: 'Android',
        'appium:automationName': 'UiAutomator2',

        // Add your existing app capabilities here
        'appium:noReset': true
    }
};
