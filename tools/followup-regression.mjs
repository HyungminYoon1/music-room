// Run each check from the app root in a fresh Playwright browser context.
import assert from "node:assert/strict";

export const checks = {
  async N06(page) {
    const title = page.locator("#title");
    await title.fill("작업 A");
    await title.press("Tab");
    // Record the status at the input event, before a slow browser can finish saving.
    await title.evaluate(el => el.addEventListener("input", () => {
      el.dataset.editStatus = document.getElementById("save-state").textContent;
    }, {once:true}));
    await title.fill("작업 B");
    assert.doesNotMatch(await title.getAttribute("data-edit-status"), /저장됨/);
    await page.waitForFunction(() => document.querySelector("#save-state").textContent.includes("저장됨"));
    assert.ok(await title.evaluate(el => document.activeElement === el));
    const other = await page.context().newPage();
    await other.goto(page.url());
    assert.equal(await other.locator("#title").inputValue(), "작업 B");
    await page.bringToFront();
    // Firefox fill() emits its own compositionend. Keep this composition open.
    await title.evaluate(el => {
      el.dispatchEvent(new CompositionEvent("compositionstart", {bubbles:true}));
      el.value = "작업 ㅎ";
      el.dispatchEvent(new InputEvent("input", {bubbles:true, isComposing:true}));
    });
    await page.waitForTimeout(550);
    await other.reload();
    assert.equal(await other.locator("#title").inputValue(), "작업 B");
    await title.evaluate(el => {
      el.value = "작업 한";
      el.dispatchEvent(new CompositionEvent("compositionend", {bubbles:true, data:"한"}));
    });
    await title.press("Tab");
    await page.waitForFunction(() => document.querySelector("#save-state").textContent.includes("저장됨"));
    await other.reload();
    assert.equal(await other.locator("#title").inputValue(), "작업 한");
  },
  async N13(page) {
    const card = page.locator(".track-card").nth(1);
    await card.press("Enter");
    assert.ok(await card.evaluate(el => el === document.activeElement));
    const mute = card.locator("button").first();
    await mute.press("Space");
    assert.ok(await mute.evaluate(el => el === document.activeElement));
    assert.equal(await mute.getAttribute("aria-pressed"), "true");
  },
};
