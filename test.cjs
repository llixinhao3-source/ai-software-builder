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
const snapshot = {
  version: 1,
  scene: "ledger",
  digits: 2,
  fields: ["备注", "部门"],
  rows: [[-125, "样例", "甲组"]],
};
const load = (
  changes = {},
  fields = ["部门", "备注", "项目"],
  scene = "账本",
) =>
  core.readSnapshot({ ...snapshot, ...changes }, core.formFor(scene), fields);
test("map by name and leave new columns blank", () =>
  assert.deepEqual(Array.from(load()[0]), [-125, "甲组", "样例", ""]));
test("reject missing and duplicate columns", () => {
  assert.throws(() => load({}, ["部门"]));
  assert.throws(() => load({ fields: ["部门", "部门"] }));
});
test("reject incompatible snapshot", () => {
  for (const edit of [
    { digits: 0 },
    { version: 2 },
    { scene: "stock" },
    { rows: [] },
    { rows: Array(501).fill(snapshot.rows[0]) },
  ])
    assert.throws(() => load(edit));
});
test("reject whole file if last record is invalid", () => {
  for (const row of [
    [1.5, "", ""],
    [1, ""],
    [1, {}, ""],
    [1, "x".repeat(81), ""],
    [100000001, "", ""],
  ])
    assert.throws(() => load({ rows: [snapshot.rows[0], row] }));
});
test("enforce attendance and inventory ranges", () => {
  const data = { scene: "attendance", digits: 0, fields: [], rows: [[-3]] };
  assert.throws(() => load(data, [], "签到"));
  assert.equal(load({ ...data, scene: "stock" }, [], "库存")[0][0], -3);
});
