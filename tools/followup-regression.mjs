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
  async F11(page) {
    const field = page.locator("#title");
    await field.fill("작품 제목 확인");
    const prevented = await field.evaluate(el => {
      const key = new KeyboardEvent("keydown",{bubbles:true,cancelable:true,key:"s",ctrlKey:true,isComposing:true});
      return !el.dispatchEvent(key);
    });
    assert.equal(prevented,false);
    const files = [];
    page.on("download", d => files.push(d));
    await field.evaluate(el => window.addEventListener("keydown", e => {
      if (e.key.toLowerCase()==="s") el.dataset.handled=String(e.defaultPrevented);
    }));
    const received = page.waitForEvent("download",{timeout:12000}).catch(()=>null);
    await field.press("Control+s");
    assert.equal(await field.getAttribute("data-handled"),"true","handle Ctrl+S while typing the title");
    const file = await received;
    assert.ok(file);
    const {readFile}=await import("node:fs/promises");
    const raw=await readFile(await file.path(),"utf8");
    assert.equal(JSON.parse(raw).title,"작품 제목 확인");
    assert.equal(files.length,1);
    assert.ok(await field.evaluate(el => document.activeElement===el));
    assert.equal(await field.evaluate(el => !el.dispatchEvent(new KeyboardEvent("keydown",
      {bubbles:true,cancelable:true,key:"z",ctrlKey:true}))),false);
  },
  async G02(page) {
    const field = page.locator("#track-name"), edited = "입력 중 수정";
    const guarded = () => page.evaluate(() => !window.dispatchEvent(new Event("beforeunload", {cancelable:true})));
    if (!(await field.isVisible())) await page.locator(".track-settings summary").click();
    await field.fill("첫 저장");
    await field.press("Tab");
    await page.locator("#save-state").filter({hasText:/저장됨/}).waitFor();
    await field.fill(edited);
    assert.ok(await guarded(), "pending field must be guarded");
    assert.doesNotMatch(await page.locator("#save-state").innerText(), /저장됨/);
    const downloads = [];
    page.on("download", file => downloads.push(file));
    await field.evaluate(el => el.dispatchEvent(new KeyboardEvent("keydown",
      {bubbles:true, cancelable:true, key:"s", ctrlKey:true, isComposing:true})));
    const ready = page.waitForEvent("download");
    await field.press("Control+s");
    const {readFile} = await import("node:fs/promises");
    const model = JSON.parse(await readFile(await (await ready).path(), "utf8"));
    assert.ok(model.tracks.some(t => t.name === edited));
    assert.equal(downloads.length, 1);
    await page.locator("#save-state").filter({hasText:/저장됨/}).waitFor();
    assert.equal(await guarded(), false);
    await page.reload();
    if (!(await field.isVisible())) await page.locator(".track-settings summary").click();
    assert.equal(await field.inputValue(), edited);
    await field.fill("다음 수정");
    const again = page.waitForEvent("download");
    await field.press("Meta+s");
    await again;
    assert.equal(downloads.length, 2);
    await field.fill("   ");
    await field.press("Control+s");
    assert.equal(await guarded(), true);
    assert.equal(downloads.length, 2);
  },
};
