const { remote } = require('webdriverio');
const fs = require('fs');
const path = require('path');

const config = require('./config');

let driver;

const screenshotFolder = path.join(__dirname, 'screenshots');

if (!fs.existsSync(screenshotFolder)) {
    fs.mkdirSync(screenshotFolder, {
        recursive: true
    });
}

// =====================================
// SAVE SCREENSHOT
// =====================================

async function takeScreenshot(filename) {

    const filePath = path.join(
        screenshotFolder,
        filename
    );

    await driver.saveScreenshot(filePath);

    console.log('Screenshot saved:', filePath);
}

// =====================================
// SAVE PAGE SOURCE
// =====================================

async function savePageSource(filename) {

    const source = await driver.getPageSource();

    const filePath = path.join(
        screenshotFolder,
        filename
    );

    fs.writeFileSync(
        filePath,
        source,
        'utf8'
    );

    console.log('Page source saved:', filePath);
}

// =====================================
// FIND WEBVIEW
// =====================================

async function switchToWebView() {

    console.log('Searching for Ionic WebView...');

    let webview = null;

    try {

        await driver.waitUntil(async () => {

            const contexts = await driver.getContexts();

            console.log('Available contexts:', contexts);

            webview = contexts.find(context =>
                typeof context === 'string' &&
                context.startsWith('WEBVIEW')
            );

            return Boolean(webview);

        }, {
            timeout: 10000,
            interval: 1000,
            timeoutMsg: 'WebView not found'
        });

        await driver.switchContext(webview);

        console.log('Switched to:', webview);

        return true;

    } catch (error) {

        console.log('WebView not available');

        await driver.switchContext('NATIVE_APP');

        return false;
    }
}

// =====================================
// METHOD 2: CLICK USING NATIVE TEXT
// =====================================

async function clickLoginNative() {

    console.log('Trying native Android selector...');

    await driver.switchContext('NATIVE_APP');

    const selectors = [

        '//*[@text="Log in here."]',

        '//*[contains(@text, "Log in here")]',

        '//*[contains(@content-desc, "Log in here")]'

    ];

    for (const selector of selectors) {

        try {

            const elements = await driver.$$(selector);

            for (const element of elements) {

                if (await element.isDisplayed()) {

                    await element.click();

                    console.log(
                        'Clicked using native selector: METHOD 2',
                        selector
                    );

                    return 'NATIVE';
                }
            }

        } catch (error) {

            console.log(
                'Native selector failed:',
                selector
            );
        }
    }

    return null;
}


// =====================================
// AUTOMATIC LOGIN LINK CLICK
// =====================================

async function clickLoginLink() {

    console.log('================================');
    console.log('SEARCHING FOR LOGIN LINK');
    console.log('================================');

    const webviewFound = await switchToWebView();

    const nativeResult = await clickLoginNative();

    if (nativeResult) {
        return nativeResult;
    }

}

// =====================================
// MAIN AUTOMATION
// =====================================

async function runAutomation() {

    let clickMethod = null;

    try {

        console.log('Connecting to Appium...');

        driver = await remote({
            ...config.appium,
            capabilities: config.capabilities
        });

        console.log('Appium connected successfully');

        // Capture welcome screen
        await takeScreenshot('welcome-screen.png');

        // Save original page source
        await savePageSource('welcome-source.xml');

        // Click "Log in here."
        clickMethod = await clickLoginLink();

        console.log(
            'Login click method:',
            clickMethod
        );

        // Allow the navigation to render
        await driver.pause(1500);

        // Capture resulting screen
        await takeScreenshot('after-login-click.png');

        // Save resulting page source
        await savePageSource('after-login-source.xml');

        console.log('================================');
        console.log('LOGIN LINK CLICK EXECUTED');
        console.log('METHOD:', clickMethod);
        console.log('================================');

        console.log(
            'Check after-login-click.png to verify navigation.'
        );

    } catch (error) {

        console.error('================================');
        console.error('TEST RESULT: FAIL');
        console.error('================================');

        console.error(error.message || error);

        if (driver) {

            try {

                await takeScreenshot('login-failed.png');

                await savePageSource('failed-source.xml');

            } catch (screenshotError) {

                console.error(
                    'Diagnostic capture failed:',
                    screenshotError.message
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
                    'Session cleanup error:',
                    error.message
                );
            }
        }
    }
}

runAutomation().catch(error => {

    console.error(error);

    process.exitCode = 1;
});