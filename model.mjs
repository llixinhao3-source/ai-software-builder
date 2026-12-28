import fs from "node:fs";
import vm from "node:vm";
const core = vm.createContext({});
vm.runInContext(
  fs.readFileSync(new URL("./core.js", import.meta.url), "utf8"),
  core,
);
const q = process.argv[2];
if (!q) throw Error("Missing input");
const requested = core.schema(q);
const response = await fetch("http://127.0.0.1:11434/api/generate", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    model: process.env.MODEL || "qwen2.5:3b",
    stream: false,
    format: {
      type: "array",
      items: {
        type: "string",
        enum: requested.length ? requested : ["部门", "备注", "项目", "分类"],
      },
      maxItems: requested.length,
      uniqueItems: true,
    },
    options: { temperature: 0 },
    prompt:
      "只输出 JSON 数组，选出用户要求的附加字段，可选部门、备注、项目、分类。" +
      q,
  }),
});
if (!response.ok) throw Error("Local inference failed " + response.status);
const reply = (await response.json()).response;
const fields = JSON.parse(reply);
const selected = [...new Set(fields)];
if (
  selected.length !== requested.length ||
  selected.some((x) => !requested.includes(x))
)
  throw Error("请核对模型返回的字段");
const html = core.generate(selected);
fs.writeFileSync("generated.html", html, { flag: "wx" });
console.log(fields);
