// Run each check from the app root in a fresh Playwright browser context.
import assert from "node:assert/strict";

export const checks = {
  async N04(page) {
    const fresh = page.locator("#fresh");
    await fresh.click();
    await page.locator("[data-tool=sorter]").click();
    await page.locator('[data-direction="0"]').click();
    await page.locator("#place").click();
    assert.equal(await page.locator("#inspect-title").innerText(), "분류기");
    const prompts = [];
    page.removeAllListeners("dialog");
    page.on("dialog", async d => {
      prompts.push(d.message());
      return prompts.length === 1 ? d.dismiss() : d.accept();
    });
    await fresh.click();
    assert.equal(await page.locator("#inspect-title").innerText(), "분류기");
    await page.reload();
    assert.equal(await page.locator("#budget").innerText(), "10 / 10");
    await fresh.click();
    assert.equal(await page.locator("#budget").innerText(), "6 / 10");
    await fresh.click();
    assert.equal(prompts.length, 2);
  },
  async F01(page) {
    const click = s => page.locator(s).click();
    const saved = () => page.getByText("기기에 저장됨", {exact:true}).first().waitFor();
    await click("[data-tool=sorter]");
    await click('[data-direction="0"]');
    await click("#place");
    await saved();
    const prompts = [];
    page.removeAllListeners("dialog");
    page.on("dialog", d => {
      prompts.push(d.message());
      return prompts.length < 3 ? d.dismiss() : d.accept();
    });
    await click("#help");
    await click("#tutorial");
    assert.equal(prompts.length, 1, "confirm before replacing the saved tutorial");
    assert.equal(await page.locator("#budget").innerText(), "10 / 10");
    await page.reload();
    assert.equal(await page.locator("#inspect-title").innerText(), "분류기");
    await click("details.practice-notes summary");
    await click('[data-practice-level="13"]');
    await saved();
    await click("#quick-tutorial");
    assert.equal(prompts.length, 2);
    assert.ok(await page.locator("#quick-tutorial").isVisible());
    await page.reload();
    await click("#quick-tutorial");
    assert.equal(prompts.length, 3);
    await saved();
    await page.reload();
    assert.equal(await page.locator("#budget").innerText(), "6 / 10");
    await click("#help");
    await click("#tutorial");
    assert.equal(prompts.length, 3, "no prompt for untouched practice");
  },
};
