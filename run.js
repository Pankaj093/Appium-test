
const {
    startDriver,
    stopDriver,
    getDriver
} = require('./helpers/driver');

const {
    takeScreenshot
} = require('./helpers/screenshot');

const {
    savePageSource
} = require('./helpers/pageSource');

const {
    loginTest
} = require('./tests/loginTest');

async function runAutomation() {

    try {

        await startDriver();

        await loginTest();

    } catch (error) {

        console.error('TEST RESULT: FAIL');
        console.error(error.message || error);

        try {

            const driver = getDriver();

            await takeScreenshot(
                driver,
                'login-failed.png'
            );

            await savePageSource(
                driver,
                'failed-source.xml'
            );

        } catch (captureError) {

            console.error(
                'Diagnostic capture failed:',
                captureError.message
            );
        }

        process.exitCode = 1;

    } finally {

        await stopDriver();
    }
}

runAutomation();
