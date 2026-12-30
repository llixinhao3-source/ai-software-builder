function schema(q) {
  return formFor(q).fields.filter((f) => q.includes(f));
}
function generate(fields, form = forms[0]) {
  if (
    !forms.includes(form) ||
    !Array.isArray(fields) ||
    fields.some((f) => typeof f !== "string" || !form.fields.includes(f)) ||
    new Set(fields).size !== fields.length
  )
    throw Error("未知或重复字段");
  const scale = 10 ** form.digits;
  return `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${form.title}</title>
 <style>body{background:#f0faf7;color:#164448;font:16px system-ui;padding:18px}input,button{font:inherit;padding:7px;margin:3px;width:125px}button{background:#145353;color:white;border:none}li{overflow-wrap:anywhere}button{cursor:pointer}button:disabled{opacity:.55}small{display:block;margin:10px 0}#backup{width:100%;max-width:300px}</style>
 <h2>${form.title} · ${form.unit} <output id="sum"></output></h2>
 <form><input required type="number" min="${form.min}" max="1000000" step="${1 / scale}" placeholder="${form.label}">
 ${fields.map((f) => '<input maxlength="80" placeholder="' + f + '">').join("")}<button>添加</button></form>
 <small>刷新将还原演示数据。请先保存副本，再到另一份空白表单中恢复。</small>
 <div id="transfer" hidden>
 <button id="save">保存数据副本</button>
 <details><summary>从副本恢复</summary>
 <input type="file" id="backup" accept=".json" aria-label="选择数据副本">
 <button id="restore" disabled>确认恢复</button></details></div>
 <p role="status" id="message"></p><ul></ul>
 <script>
 (${runForm.toString()})(${JSON.stringify(form)},${JSON.stringify(fields)},${readSnapshot.toString()});
 </script></html>`;
}

// Only user-entered rows travel. Local examples are rendered exactly once.
function readSnapshot(data, form, fields) {
  if (
    data?.version !== 1 ||
    data.scene !== form.id ||
    data.digits !== form.digits
  )
    throw Error("副本版本、业务类型或数值精度不匹配");
  const old = data.fields;
  if (
    !Array.isArray(old) ||
    new Set(old).size !== old.length ||
    old.some((f) => !form.fields.includes(f) || !fields.includes(f))
  )
    throw Error("当前表单缺少原字段或副本字段无效，请保留原字段后重新生成");
  if (!Array.isArray(data.rows) || !data.rows.length || data.rows.length > 500)
    throw Error("副本应包含 1 至 500 条新增记录");
  const scale = 10 ** form.digits;
  return data.rows.map((row) => {
    if (
      !Array.isArray(row) ||
      row.length !== old.length + 1 ||
      !Number.isSafeInteger(row[0]) ||
      row[0] < form.min * scale ||
      row[0] > 1000000 * scale ||
      row.slice(1).some((x) => typeof x !== "string" || x.length > 80)
    )
      throw Error("记录格式或数值超出范围，未导入任何数据");
    return [
      row[0],
      ...fields.map((f) => (old.includes(f) ? row[old.indexOf(f) + 1] : "")),
    ];
  });
}

function runForm(form, fields, validate) {
  const get = (id) => document.getElementById(id);
  const scale = 10 ** form.digits;
  const format = (x) => (x / scale).toFixed(form.digits);
  const rows = [];
  let total = 0,
    pending = null,
    request = 0;
  const status = (text) => {
    get("message").textContent = text;
  };
  function render([amount, ...labels], sample = false) {
    total += amount;
    get("sum").textContent = format(total);
    const li = document.createElement("li");
    li.textContent = [
      format(amount),
      ...(sample ? labels : labels.map((v, i) => fields[i] + " " + (v || "—"))),
    ].join(" · ");
    document.querySelector("ul").prepend(li);
  }
  get("sum").textContent = format(0);
  for (const seed of form.seed) render(seed, true);
  const editor = document.querySelector("form");
  function append(records) {
    request++;
    pending = null;
    get("restore").disabled = true;
    get("backup").value = "";
    for (const row of records) {
      rows.push(row);
      render(row);
    }
    status("已记录 " + rows.length + " 条，模拟示例另计。");
  }
  editor.onsubmit = (e) => {
    e.preventDefault();
    const [amount, ...labels] = editor.querySelectorAll("input");
    if (!editor.reportValidity()) return;
    if (rows.length >= 500) return status("本表已满 500 条，请保存副本。");
    append([
      [Math.round(Number(amount.value) * scale), ...labels.map((f) => f.value)],
    ]);
    editor.reset();
  };
  if (window !== window.top) {
    status("下载并打开独立 HTML 后可保存和恢复副本。");
    return;
  }
  get("transfer").hidden = false;
  get("save").onclick = () => {
    if (!rows.length) return status("暂无新增记录，模拟示例无需备份。");
    const data = {
      version: 1,
      scene: form.id,
      digits: form.digits,
      fields,
      rows,
    };
    const link = document.createElement("a");
    link.href = URL.createObjectURL(
      new Blob([JSON.stringify(data)], { type: "application/json" }),
    );
    link.download = form.id + "-data.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 2000);
  };
  get("backup").onchange = async (e) => {
    const file = e.target.files[0],
      current = ++request;
    pending = null;
    get("restore").disabled = true;
    if (!file) return;
    if (rows.length)
      return status("已有记录，请用全新表单恢复，避免覆盖或重复。");
    if (file.size > 1048576) return status("副本超过 1 MiB。");
    try {
      const text = await file.text();
      if (current !== request) return;
      pending = validate(JSON.parse(text), form, fields);
      const sum = pending.reduce((n, r) => n + r[0], 0);
      status(
        "将恢复 " +
          pending.length +
          " 条，新增合计 " +
          format(sum) +
          "，含示例总计 " +
          format(total + sum) +
          "。请确认。",
      );
      get("restore").disabled = false;
    } catch (err) {
      if (current === request)
        status(err instanceof SyntaxError ? "副本格式无效" : err.message);
    }
  };
  get("restore").onclick = () => {
    if (pending && !rows.length) append(pending);
  };
}
