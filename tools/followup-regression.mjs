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
};
