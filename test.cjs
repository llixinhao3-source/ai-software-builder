const assert = require("node:assert/strict");
const test = require("node:test");
const fs = require("node:fs");
const vm = require("node:vm");
const core = vm.createContext({});
vm.runInContext(fs.readFileSync(__dirname + "/business.js", "utf8"), core);
vm.runInContext(fs.readFileSync(__dirname + "/core.js", "utf8"), core);
test("extract fields", () => assert.equal(core.schema("部门记账")[0], "部门"));
test("reject unexpected field", () =>
  assert.throws(() => core.generate(["unknown"])));
test("scope", () => assert.throws(() => core.schema("做一个游戏")));
test("integer forms", () => {
  assert.match(
    core.generate(core.schema("签到班级"), core.formFor("签到")),
    /min="1".*step="1"/,
  );
  assert.match(core.generate(["货号"], core.formFor("库存")), /数量 ±/);
  assert.throws(() => core.generate(["部门"], core.formFor("库存")));
  assert.throws(() => core.schema("签到和库存"));
});
