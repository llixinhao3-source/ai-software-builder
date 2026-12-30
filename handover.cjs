const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const fs = require("node:fs"),
  path = require("node:path"),
  os = require("node:os");
const url = (name) => require("node:url").pathToFileURL(name).href;
(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "form-demo-"));
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const p = await browser.newPage();
    p.setDefaultTimeout(5000);
    async function build(q, name) {
      await p.goto(url(path.join(__dirname, "index.html")));
      await p.fill("#q", q);
      await p.click("#build");
      const ready = p.waitForEvent("download");
      await p.click("#save");
      const dest = path.join(dir, name + ".html");
      await (await ready).saveAs(dest);
      return url(dest);
    }
    const first = await build("带备注的账本", "before");
    const next = await build("带部门、项目和备注的账本", "after");
    await p.goto(first);
    await p.fill("input[type=number]", "-1.25");
    await p.fill("[placeholder=备注]", "样例 A");
    await p.click("form button");
    const backup = path.join(dir, "data.json");
    const ready = p.waitForEvent("download");
    await p.click("#save");
    await (await ready).saveAs(backup);
    assert.equal(JSON.parse(fs.readFileSync(backup)).rows.length, 1);
    const second = await browser.newContext({
      viewport: { width: 390, height: 844 },
    });
    const target = await second.newPage();
    target.setDefaultTimeout(5000);
    await target.goto(next);
    await target.click("summary");
    await target.setInputFiles("#backup", backup);
    await target.waitForSelector("#restore:enabled");
    assert.equal(await target.innerText("#sum"), "69.50");
    await target.click("#restore");
    assert.equal(await target.innerText("#sum"), "68.25");
    assert.match(await target.innerText("ul"), /部门 — · 备注 样例 A · 项目 —/);
    await target.setInputFiles("#backup", backup);
    assert(await target.isDisabled("#restore"));
    assert.equal(await target.locator("li").count(), 3);
    assert(
      await target.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    console.log(
      "PASS: generated HTML, two Chrome contexts, added fields, exact balance, repeat blocked",
    );
  } finally {
    await browser.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
})();
