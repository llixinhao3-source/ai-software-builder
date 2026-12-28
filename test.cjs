const assert = require("node:assert/strict");
const test = require("node:test");
const fs = require("node:fs");
const vm = require("node:vm");
const core = vm.createContext({});
vm.runInContext(fs.readFileSync(__dirname + "/core.js", "utf8"), core);
test("extract fields", () => assert.equal(core.schema("部门记账")[0], "部门"));
test("reject unexpected field", () =>
  assert.throws(() => core.generate(["unknown"])));
test("scope", () => assert.throws(() => core.schema("做一个游戏")));
