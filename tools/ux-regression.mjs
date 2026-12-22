// Playwright checks. Supply a fresh page at the app root for each case.
import assert from "node:assert/strict";

export const checks = {
  async W11(page) {
    for(const width of [320,360,375,390,412,480]) {
      await page.setViewportSize({width,height:800});
      const overflow = await page.locator('label.file-open').evaluateAll(els=>els.map(e=>e.scrollWidth-e.clientWidth));
      assert.equal(overflow.length,2);
      assert.ok(overflow.every(x=>x<=1),width+'px: '+overflow);
    }
  },
  async W15(page) {
    const title = await page.locator('#title').inputValue();
    await page.locator('#open').setInputFiles({name:'broken.json',mimeType:'application/json',buffer:Buffer.from('{"bad":')});
    await page.locator('#status').filter({hasText:/JSON|파일|프로젝트/}).waitFor();
    assert.match(await page.locator('#status').innerText(),/기존.*유지/);
    assert.equal(await page.locator('#title').inputValue(),title);
  },
  async W17(page) {
    for (const width of [320,390]) {
      await page.setViewportSize({width,height:780});
      const targets = await page.locator('.track-card button').evaluateAll(els=>els.map(e=>e.getBoundingClientRect()).map(b=>[b.width,b.height]));
      assert.ok(targets.length>=2);
      assert.ok(targets.every(([w,h])=>Math.min(w,h)>=32), JSON.stringify(targets[0]));
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    }
  }
};
