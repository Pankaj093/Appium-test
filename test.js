const { remote } = require('webdriverio');
const fs = require('fs');
const path = require('path');

const config = require('./config');

let driver;

const screenshotFolder = path.join(
    __dirname,
    'screenshots'
);

fs.mkdirSync(screenshotFolder, {
    recursive: true
});

// ======================================
// SAVE SCREENSHOT
// ======================================

async function takeScreenshot(filename) {

    const filePath = path.join(
        screenshotFolder,
        filename
    );

    // Native context captures the device screen
    await driver.switchContext('NATIVE_APP');

    await driver.saveScreenshot(filePath);

    console.log('Screenshot saved:', filePath);
}

// ======================================
// SAVE PAGE SOURCE
// ======================================

async function savePageSource(filename) {

    const source = await driver.getPageSource();

    fs.writeFileSync(
        path.join(screenshotFolder, filename),
        source,
        'utf8'
    );

    console.log('Page source saved:', filename);
}

// ======================================
// FIND WEBVIEW
// ======================================

async function findWebView() {

    console.log('Searching for WebView...');

    let webview = null;

    try {

        await driver.waitUntil(async () => {

            const contexts = await driver.getContexts();

            console.log('Contexts:', contexts);

            webview = contexts.find(
                c => typeof c === 'string' &&
                     c.startsWith('WEBVIEW')
            );

            return Boolean(webview);

        }, {
            timeout: 10000,
            interval: 1000
        });

        await driver.switchContext(webview);

        console.log('WebView found:', webview);

        return true;

    } catch (error) {

        console.log('WebView unavailable');

        await driver.switchContext('NATIVE_APP');

        return false;
    }
}

// ======================================
// CLICK LOGIN LINK
// ======================================

async function clickLoginLink() {

    console.log('Searching for Log in here...');

    // METHOD 1: WebView CSS selector
    const hasWebView = await findWebView();

    if (hasWebView) {

        try {

            const loginLink = await driver.$(
                'a.already_account_txt'
            );

           await loginLink.waitForClickable({
        timeout: 10000
        });

     // Wait 3 seconds before clicking Login
     await driver.pause(6000);

await loginLink.click();

            await loginLink.click();

            console.log('Login clicked via WebView');

            return 'WEBVIEW';

        } catch (error) {

            console.log(
                'WebView selector failed:',
                error.message
            );
        }
    }

    // METHOD 2: Native Android selector
    await driver.switchContext('NATIVE_APP');

    const nativeSelectors = [
        '//*[@text="Log in here."]',
        '//*[contains(@text,"Log in here")]',
        '//*[contains(@content-desc,"Log in here")]'
    ];

    for (const selector of nativeSelectors) {

        try {

            const elements = await driver.$$(selector);

            for (const element of elements) {

                if (await element.isDisplayed()) {
                  // Wait 3 seconds before clicking Login
                    await driver.pause(6000)
                    await element.click();

                    console.log('Login clicked via native');

                    return 'NATIVE';
                }
            }

        } catch (error) {

            console.log('Native selector failed');
        }
    }

    // METHOD 3: Optional coordinate tap
    // Only use coordinates that you have verified
    // for the current screen and emulator.

    const tapX = Number(process.env.LOGIN_TAP_X);
    const tapY = Number(process.env.LOGIN_TAP_Y);

    if (
        process.env.LOGIN_TAP_X &&
        process.env.LOGIN_TAP_Y &&
        Number.isFinite(tapX) &&
        Number.isFinite(tapY) &&
        tapX >= 0 &&
        tapY >= 0
    ) {

        const rect = await driver.getWindowRect();

        if (
            tapX >= rect.width ||
            tapY >= rect.height
        ) {
            throw new Error(
                'Login tap coordinates are outside the screen'
            );
        }

        await driver.execute('mobile: clickGesture', {
            x: Math.round(tapX + rect.x),
            y: Math.round(tapY + rect.y)
        });

        console.log('Coordinate tap executed');

        return 'COORDINATES';
    }

    throw new Error(
        'Login link not found. No fallback coordinates configured.'
    );
}

// ======================================
// MAIN TEST
// ======================================

async function runAutomation() {

    let result = 'FAIL';

    try {

        console.log('================================');
        console.log('STARTING APPIUM TEST');
        console.log('================================');

        driver = await remote({
            ...config.appium,
            capabilities: config.capabilities
        });

        console.log('Appium connected');

        // STEP 1: Capture welcome screen
        console.log('Capturing welcome screen...');

        await takeScreenshot('01-welcome-screen.png');

        await savePageSource('01-welcome-source.xml');

        // STEP 2: Click login link
        console.log('Clicking Log in here...');

        const clickMethod = await clickLoginLink();

        console.log('Click method:', clickMethod);

        // STEP 3: Let navigation render
        // This is a fallback delay, not a page assertion.
        await driver.pause(2000);

        // STEP 4: Capture screen after click
        console.log('Capturing screen after login click...');

        await takeScreenshot('02-after-login-click.png');

        // STEP 5: Save page source
        await savePageSource('02-login-source.xml');

        result = 'CAPTURE COMPLETED';

        console.log('================================');
        console.log(result);
        console.log('Click method:', clickMethod);
        console.log('================================');

        console.log(
            'Review 02-after-login-click.png to ' +
            'confirm that the login page opened.'
        );

    } catch (error) {

        console.error('TEST FAILED:', error.message);

        if (driver) {

            try {
                await takeScreenshot('login-failed.png');
            } catch (e) {
                console.error(
                    'Screenshot failed:',
                    e.message
                );
            }
        }

        process.exitCode = 1;

    } finally {

        if (driver) {

            try {

                await driver.deleteSession();

                console.log('Appium session closed');

            } catch (error) {

                console.error(
                    'Session cleanup failed:',
                    error.message
                );
            }
        }

        console.log('Final result:', result);
    }
}

runAutomation().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
