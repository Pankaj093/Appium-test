
const fs = require('fs');
const path = require('path');

const screenshotFolder = path.join(
    __dirname,
    '../screenshots'
);

fs.mkdirSync(screenshotFolder, {
    recursive: true
});

async function savePageSource(driver, filename) {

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

module.exports = {
    savePageSource
};
