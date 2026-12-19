
const {
    switchToWebView,
    switchToNative
} = require('../helpers/context');

async function clickLoginNative(driver) {

    console.log('Trying native Android selector...');

    await switchToNative(driver);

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
                        'Clicked using native selector:',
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

async function clickLoginLink(driver) {

    console.log('Searching for login link...');

    // First detect WebView
    const webviewFound = await switchToWebView(driver);

    if (webviewFound) {

        // Native fallback can be used if WebView
        // element interaction is unsuccessful.
        console.log('WebView detected');
    }

    const nativeResult = await clickLoginNative(driver);

    if (nativeResult) {
        return nativeResult;
    }

    throw new Error('Login link not found');
}

module.exports = {
    clickLoginLink,
    clickLoginNative
};
