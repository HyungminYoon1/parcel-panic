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
  async G01(page) {
    const click = s => page.locator(s).click();
    await click("#campaign");
    await click('[data-level="14"]');
    if (await page.locator("#board").getAttribute("data-cursor-x") === "1")
      await page.locator("#board").press("ArrowRight");
    await page.keyboard.press("Space");
    await page.waitForFunction(() => document.querySelector("#save-status").textContent.includes("기기에 저장됨"));
    const read = () => page.evaluate(() => localStorage.getItem("parcel-panic-save-v2"));
    const original = await read();
    assert.ok(JSON.parse(original).entries[14].layout["2,1"]);
    await click("#ranked");
    assert.match(await page.locator("#budget").innerText(), /^0 /);
    await page.locator("#board").press("ArrowRight");
    await page.keyboard.press("Space");
    await click("#reset");
    await click(".save-tools summary");
    await click("#restore");
    await page.waitForFunction(() => document.body.dataset.mode === "independent");
    assert.equal(await read(), original, "ranked play must preserve the normal design");
    await page.reload();
    assert.match(await page.locator("#budget").innerText(), /^1 /);
    if (await page.locator("#board").getAttribute("data-cursor-x") === "1")
      await page.locator("#board").press("ArrowRight");
    assert.equal(await page.locator("#inspect-title").innerText(), "벨트");
    await click("#ranked");
    await click("#fresh");
    assert.equal(await page.locator("body").getAttribute("data-mode"), "ranked",
      "declining a fresh normal attempt must keep the ranked session");
    assert.equal(await read(), original);
  },
  async G09(page) {
    await page.locator("#campaign").click();
    await page.locator('[data-level="14"]').click();
    const board = page.locator("#board");
    const col = Number(await board.getAttribute("data-cursor-x"));
    if (col === 2) await board.press("ArrowLeft");
    assert.equal(await page.locator("#cursor-label").textContent(), "2열 / 2행");
    assert.match(await page.locator("#inspect-title").innerText(), /막힌|장애물/);
    assert.ok(await page.locator("#place").isDisabled());
    await board.press("Space");
    assert.match(await page.locator("#budget").innerText(), /^0 /);
    await board.press("ArrowRight");
    assert.equal(await page.locator("#cursor-label").innerText(), "3열 / 2행");
    assert.match(await board.getAttribute("aria-label"), /3열 2행/);
    assert.ok(await page.locator("#place").isEnabled());
    await board.press("Space");
    assert.match(await page.locator("#budget").innerText(), /^1 /);
  },
};
