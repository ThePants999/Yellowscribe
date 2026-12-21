const {Builder, By, until} = require("selenium-webdriver");
const chrome = require('selenium-webdriver/chrome');
const path = require("path");
const service = require("../service");

jest.setTimeout(15000);

class YellowScribeMainPage {
   constructor(driver) {
      this.driver = driver
   }

   async start(server) {
      return this.driver.get(server)
   }

   async rosterUploadForm() {
      return this.driver.wait(until.elementLocated(By.id('rosterUpload')));
   }

   async uploadRoster(file) {
      return this.rosterUploadForm()
          .then(e => e.sendKeys(file));
   }

   async submitRoster() {
      const submitRoster = By.id('submit');

      const button = await this.driver.findElement(submitRoster)
      return this.driver.executeScript("arguments[0].scrollIntoView(true);", button)
          .then(() => this.driver.sleep(500))
          .then(() => button.click())
   }

   async getCode() {
      return this.driver.wait(until.elementLocated(By.id('codeContainer')))
          .then(codeInput => codeInput.getAttribute("value"))
   }
}


describe("browser tests", () => {

   beforeAll(() => {
      service.loadModules()
      service.server.listen(0);
   })

   afterAll(done => {
      service.server.close(done);
   })

   test("upload a roster should give a code", async () => {
      const filePath = path.join(__dirname, "../samples", "sample-army.rosz")

      let driver = await new Builder()
          .forBrowser('chrome')
          .setChromeOptions(new chrome.Options().addArguments('--headless=new'))
          .build();

      try {
         const port = service.server.address().port

         const mainPage = new YellowScribeMainPage(driver)
         const code = await mainPage.start(`http://127.0.0.1:${port}`)
             .then(() => mainPage.uploadRoster((filePath)))
             .then(() => mainPage.submitRoster())
             .then(() => mainPage.getCode())

         expect(code).toStrictEqual(expect.stringMatching(/[a-z0-9]+/))

         await driver.get(`http://127.0.0.1:${port}/get_army_by_id?id=${code}`)
         // Chrome wraps the JSON response in its own viewer page, so read the raw
         // text back out of the <pre> and check the stored roster came back.
         const content = await driver.findElement(By.css("pre")).getText()
         const stored = JSON.parse(content)
         expect(stored.order.length).toBeGreaterThan(0)
         expect(Object.keys(stored.armyData).length).toBeGreaterThan(0)
         expect(typeof stored.baseScript).toBe("string")
      } finally {
         await driver.quit()
      }
   });
});