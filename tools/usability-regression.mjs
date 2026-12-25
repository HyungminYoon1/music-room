// Run each check on a freshly loaded app in an isolated Playwright context.
import assert from "node:assert/strict";

export const checks = {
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
};
