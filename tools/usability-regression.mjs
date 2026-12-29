// Run each check on a freshly loaded app in an isolated Playwright context.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

export const checks = {
  async R02(page) {
    const key = "score-lab-project-v1";
    const create = async () => {
      await page.click("#new");
    };
    await page.fill("#title", "내 작업");
    await page.press("#title", "Tab");
    await page.evaluate(k => {
      function rename(title) {
        const doc = JSON.parse(localStorage.getItem(k));
        doc.title = title;
        localStorage.setItem(k, JSON.stringify(doc));
      }
      rename("먼저 저장한 작업");
      window.confirm = text => {
        // The storage event can arrive just after a native confirmation returns.
        if (text.includes("먼저 저장한 작업")) setTimeout(() => rename("최신 작업"), 0);
        return true;
      };
    }, key);
    await create();
    await page.waitForFunction(k => localStorage.getItem(k)?.includes("최신 작업"), key);
    await page.waitForFunction(() => document.body.innerText.includes("교체를 중단") ||
      document.querySelector("#title").value !== "내 작업");
    assert.equal(await page.inputValue("#title"), "내 작업");
    assert.equal(await page.isVisible("#open-latest"), true);
    await create();
    await page.waitForFunction(k => !localStorage.getItem(k).includes("최신 작업"), key);
    assert.notEqual(await page.inputValue("#title"), "내 작업");
  },
  async M05(page) {
    const settings = page.locator("details.track-settings");
    if (!await settings.evaluate(node => node.open)) await settings.locator("summary").click();
    for (const id of ["templates","timing-map","add-track","browse-instruments","add-chord"]) {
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
  async K11(page) {
    await page.fill("#title","저장 검사");
    await page.press("#title","Tab");
    const field=page.locator("#bars"),save=page.locator("#save");
    const files=[];
    page.on("download",file=>files.push(file));
    await field.fill("80");
    await save.click();
    assert.equal(await field.inputValue(),"80","Keep the invalid input available for correction");
    assert.ok(await field.evaluate(f=>document.activeElement===f));
    await field.press("Control+s");
    await field.fill("12");
    const [file]=await Promise.all([page.waitForEvent("download"),save.click()]);
    const doc=JSON.parse(await readFile(await file.path(),"utf8"));
    assert.equal(doc.bars,12);
    assert.equal(files.length,1);
  },
  async K14(page) {
    await page.evaluate(()=>{
      window.playRequests=0;
      document.addEventListener("click",e=>{
        if(e.target.closest("#play")){
          window.playRequests++;
          e.stopImmediatePropagation();
        }
      },true);
    });
    for(const header of await page.locator("summary:visible").all()){
      const open=()=>header.evaluate(el=>el.closest("details").open);
      const before=await open();
      await header.press("Space");
      assert.equal(await open(),!before);
      await header.press("Enter");
      assert.equal(await open(),before);
    }
    assert.equal(await page.evaluate(()=>window.playRequests),0);
  },
  async J02(page) {
    await page.fill("#title", "수치 저장 확인");
    await page.locator("#title").press("Tab");
    const field = page.locator("#bars");
    const readValue = doc => doc.bars;
    const files = [];
    page.on("download", file => files.push(file));
    await page.waitForFunction(() => document.querySelector("#save-state").textContent.includes("저장됨"));
    await field.fill("9999");
    assert.doesNotMatch(await page.innerText("#save-state"), /저장됨/);
    await field.press("Control+s");
    assert.equal(await field.inputValue(), "9999");
    assert.ok(await page.evaluate(() => !dispatchEvent(new Event("beforeunload", {cancelable:true}))));
    await field.fill("10");
    await field.dispatchEvent("keydown", {key:"s",ctrlKey:true,isComposing:true});
    for (const key of ["Control+s", "Meta+s"]) {
      const [file] = await Promise.all([page.waitForEvent("download"), field.press(key)]);
      assert.equal(readValue(JSON.parse(await readFile(await file.path(), "utf8"))), 10);
    }
    assert.equal(files.length, 2);
    await page.waitForFunction(() => document.querySelector("#save-state").textContent.includes("저장됨"));
    await page.reload();
    assert.equal(Number(await field.inputValue()), 10);
  },
  async H12(page) {
    const visible = () => page.evaluate(() => {
      const el = document.activeElement;
      const region = el.closest("#levels, #track-list");
      if (!region) return false;
      const a = el.getBoundingClientRect(), b = region.getBoundingClientRect();
      return a.left >= b.left - 1 && a.right <= b.right + 1;
    });
    await page.setViewportSize({width:390,height:720});
    await page.locator(".track-card").first().focus();
    for (let n = 0; n < 40; n++) {
      if (await page.locator(":focus").getAttribute("aria-label") === "비올라 SOLO") break;
      await page.keyboard.press("Tab");
    }
    assert.equal(await page.locator(":focus").getAttribute("aria-label"), "비올라 SOLO");
    assert(await visible(), "Solo control clipped after Tab");
    await page.keyboard.press("Space");
    assert(await visible(), "Solo control clipped after activation");
  },
  async I02(page) {
    await page.fill("#title", "저장 테스트");
    await page.locator("#title").press("Tab");
    const value = doc => doc.tempo;
    const field = page.locator("#tempo");
    const expected = 137;
    const downloads = [];
    page.on("download", d => downloads.push(d));
    const read = async action => {
      const [file] = await Promise.all([page.waitForEvent("download"), action()]);
      return value(JSON.parse(await readFile(await file.path(), "utf8")));
    };
    await page.waitForFunction(() => document.querySelector("#save-state").textContent.includes("저장됨"));
    await field.fill(String(expected));
    assert.doesNotMatch(await page.innerText("#save-state"), /저장됨/);
    assert(await page.evaluate(() => !dispatchEvent(new Event("beforeunload",{cancelable:true}))));
    await field.dispatchEvent("keydown", {key:"s",ctrlKey:true,isComposing:true});
    await field.fill("9999");
    await field.press("Control+s");
    assert.equal(await field.inputValue(), "9999");
    assert.doesNotMatch(await page.innerText("#save-state"), /저장됨/);
    await field.fill(String(expected));
    for (const key of ["Control+s", "Meta+s"]) {
      assert.equal(await read(() => field.press(key)), expected);
    }
    assert.equal(downloads.length, 2);
    await page.waitForFunction(() => document.querySelector("#save-state").textContent.includes("저장됨"));
    await page.reload();
    assert.equal(await read(() => page.click("#save")), expected);
  },
};
