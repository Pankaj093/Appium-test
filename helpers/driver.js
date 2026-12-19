
const { remote } = require('webdriverio');
const config = require('../config/config');

let driver;

async function startDriver() {

    console.log('Connecting to Appium...');

    driver = await remote({
        ...config.appium,
        capabilities: config.capabilities
    });

    console.log('Appium connected successfully');

    return driver;
}

function getDriver() {
    if (!driver) {
        throw new Error('Appium driver is not initialized');
    }

    return driver;
}

async function stopDriver() {

    if (driver) {
        await driver.deleteSession();
        driver = null;

        console.log('Appium session closed');
    }
}

module.exports = {
    startDriver,
    getDriver,
    stopDriver
};
