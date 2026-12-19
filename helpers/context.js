
async function switchToWebView(driver) {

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

async function switchToNative(driver) {
    await driver.switchContext('NATIVE_APP');
}

module.exports = {
    switchToWebView,
    switchToNative
};
