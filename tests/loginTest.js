
const {
    getDriver
} = require('../helpers/driver');

const {
    takeScreenshot
} = require('../helpers/screenshot');

const {
    savePageSource
} = require('../helpers/pageSource');

const {
    clickLoginLink
} = require('../actions/loginActions');

async function loginTest() {

    const driver = getDriver();

    console.log('Starting Login Test...');

    // Welcome screen
    await takeScreenshot(
        driver,
        'welcome-screen.png'
    );

    await savePageSource(
        driver,
        'welcome-source.xml'
    );

    // Click login link
    const clickMethod = await clickLoginLink(driver);

    console.log('Login click method:', clickMethod);

    // Wait for navigation
    await driver.pause(1500);

    // Capture resulting screen
    await takeScreenshot(
        driver,
        'after-login-click.png'
    );

    await savePageSource(
        driver,
        'after-login-source.xml'
    );

    console.log('LOGIN TEST COMPLETED');
}

module.exports = {
    loginTest
};
