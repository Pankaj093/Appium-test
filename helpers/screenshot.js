
const fs = require('fs');
const path = require('path');

const screenshotFolder = path.join(
    __dirname,
    '../screenshots'
);

fs.mkdirSync(screenshotFolder, {
    recursive: true
});

async function takeScreenshot(driver, filename) {

    const filePath = path.join(
        screenshotFolder,
        filename
    );

    await driver.saveScreenshot(filePath);

    console.log('Screenshot saved:', filePath);
}

module.exports = {
    takeScreenshot
};
