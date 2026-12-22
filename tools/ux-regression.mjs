// Playwright checks. Supply a fresh page at the app root for each case.
// W08 uses a context where localStorage writes fail.
import assert from "node:assert/strict";

export const checks = {
  async W08(page) {
    await page.locator('[data-tool=sorter]').click();
    await page.locator('[data-direction="0"]').click();
    await page.locator('#place').click();
    const warning = page.getByText(/저장 불가|저장하지 못/).first();
    await warning.waitFor();
    const box = await warning.boundingBox();
    assert.ok(box.y>=0 && box.y+box.height<=page.viewportSize().height,'Save failure must be visible without scrolling');
  },
  async W13(page) {
    await page.locator('[data-tool=sorter]').click();
    await page.locator('[data-direction="0"]').click();
    await page.locator('#place').click();
    await page.locator('#undo').click();
    assert.match(await page.locator('#status').innerText(),/취소/);
    assert.match(await page.locator('#budget').innerText(),/6 \/ 10/);
    await page.locator('#redo').click();
    assert.match(await page.locator('#status').innerText(),/복구/);
    assert.match(await page.locator('#budget').innerText(),/10 \/ 10/);
  }
};
