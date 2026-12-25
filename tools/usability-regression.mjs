// Run each check on a freshly loaded app in an isolated Playwright context.
import assert from "node:assert/strict";

export const checks = {
  async I06(page) {
    await page.click("#campaign");
    await page.click('[data-level="14"]');
    await page.click("#ranked");
    await page.click("#place");
    const state = async () => Promise.all(["#budget","#attempt-mode","#phase","#clock"].map(s => page.innerText(s)));
    const before = await state();
    assert.match(before[0], /^1\s*\//);
    await page.click("#ranked");
    assert.deepEqual(await state(), before);
    await page.click("#campaign");
    await page.click('[data-level="14"]');
    assert.deepEqual(await state(), before);
    await page.click(".ranking-panel > summary");
    let cancelled = false;
    page.removeAllListeners("dialog");
    page.once("dialog", d => { cancelled = true; return d.dismiss(); });
    await page.getByRole("button", {name:"공개 기록 도전",exact:true}).click();
    assert(cancelled, "Ask before starting a new public attempt");
    assert.deepEqual(await state(), before);
    const prompts = [];
    page.removeAllListeners("dialog");
    page.on("dialog", d => {
      prompts.push(d.message());
      return prompts.length === 1 ? d.dismiss() : d.accept();
    });
    await page.click("#campaign");
    const another = page.locator('[data-level="1"]');
    await another.click();
    assert.equal(prompts.length, 1);
    assert.deepEqual(await state(), before);
    if (!await another.isVisible()) await page.click("#campaign");
    await another.click();
    assert.notEqual(await page.innerText("#attempt-mode"), before[1]);
  },
};
