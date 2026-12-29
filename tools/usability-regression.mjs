// Run each check on a freshly loaded app in an isolated Playwright context.
import assert from "node:assert/strict";

export const checks = {
  async M03(page) {
    for (const id of ["help","campaign"]) {
      const trigger = page.locator("#" + id);
      await trigger.waitFor({state:"visible"});
      // WebKit touch activation does not necessarily focus the tapped button.
      await trigger.evaluate(button => { document.activeElement.blur(); button.click(); });
      await page.locator("dialog[open]").waitFor({state:"visible"});
      await page.keyboard.press("Escape");
      await page.locator("dialog[open]").waitFor({state:"detached"});
      await page.evaluate(() => new Promise(resolve =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve(true)))));
      assert.equal(await page.evaluate(() => document.activeElement.id), id);
    }
  },
  async K16(page) {
    await page.click('[data-tool="sorter"]');
    await page.click('[data-direction="0"]');
    await page.click("#place");
    const cost = await page.innerText("#budget");
    assert.ok(await page.isEnabled("#undo"));
    await page.click("#step");
    await page.click("#reset");
    assert.ok(await page.isEnabled("#undo"));
    await page.click("#undo");
    assert.notEqual(await page.innerText("#budget"),cost);
    await page.click("#redo");
    assert.equal(await page.innerText("#budget"),cost);
    await page.click("#step");
    const [file] = await Promise.all([page.waitForEvent("download"),page.click("#export")]);
    assert.equal(await file.failure(),null);
  },
  async J03(page) {
    const key = "parcel-panic-save-v2";
    await page.click('[data-tool="sorter"]');
    await page.click("#place");
    await page.waitForFunction(k => !!localStorage.getItem(k), key);
    await page.click(".save-tools summary");
    // Change the underlying snapshot during confirmation without a timing race.
    const updated = await page.evaluate(k => {
      const raw = localStorage.getItem(k) + " ";
      window.confirm = () => {
        localStorage.setItem(k, raw);
        window.confirm = () => true;
        return true;
      };
      return raw;
    }, key);
    const clear = page.locator("#delete-save");
    await clear.click();
    await page.waitForFunction(k => localStorage.getItem(k) === null || /삭제를 (취소|중단)/.test(document.body.innerText), key);
    assert.equal(await page.evaluate(k => localStorage.getItem(k), key), updated);
    await clear.click();
    await page.waitForFunction(k => localStorage.getItem(k) === null, key);
  },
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
