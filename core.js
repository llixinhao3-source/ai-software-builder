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
  return `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>${form.title}</title>
 <style>body{background:#f0faf7;color:#164448;font:16px system-ui;padding:18px}input,button{font:inherit;padding:7px;margin:3px;width:125px}button{background:#145353;color:white;border:none}li{overflow-wrap:anywhere}</style>
 <h2>${form.title} · ${form.unit} <output id="sum"></output></h2>
 <form><input required type="number" min="${form.min}" max="1000000" step="${1 / scale}" placeholder="${form.label}">
 ${fields.map((f) => '<input placeholder="' + f + '">').join("")}<button>添加</button></form>
 <ul></ul><small>演示数据，刷新还原</small>
 <script>
 let total=0;
const format=x=>(x/${scale}).toFixed(${form.digits});
document.querySelector('output').textContent=format(0);
 function add(value,labels){
 total+=value;
 document.querySelector('output').textContent=format(total);
 const li=document.createElement('li');li.textContent=[format(value),...labels].join(' · ');
 document.querySelector('ul').prepend(li)
 }
 for(const [value,label] of ${JSON.stringify(form.seed)})add(value,[label]);
 document.querySelector('form').onsubmit=e=>{
 e.preventDefault();
 const [amount,...rest]=document.querySelectorAll('input');
 if(!amount.checkValidity())return;add(Math.round(Number(amount.value)*${scale}),rest.map(f=>f.value));e.target.reset()
 }
 </script></html>`;
}
