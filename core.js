function schema(q) {
  if (!/账本|记账|收支/.test(q)) throw Error("请描述一个账本");
  return ["部门", "备注", "项目", "分类"].filter((f) => q.includes(f));
}
function generate(fields) {
  if (
    !Array.isArray(fields) ||
    !fields.every((f) => schema("账本部门备注项目分类").includes(f))
  )
    throw Error("未知字段");
  return `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>模拟账本</title>
 <style>body{background:#f0faf7;color:#164448;font:16px system-ui;padding:18px}input,button{font:inherit;padding:7px;margin:3px;width:125px}button{background:#145353;color:white;border:none}li{overflow-wrap:anywhere}</style>
 <h2>模拟账本 · ¥ <output id="sum"></output></h2>
 <form><input required type="number" min="-1000000" max="1000000" step=".01" placeholder="金额 ±">
 ${fields.map((f) => '<input placeholder="' + f + '">').join("")}<button>记一笔</button></form>
 <ul></ul><small>演示数据，刷新还原</small>
 <script>
 let cents=0;
 function add(value,labels){
 cents+=value;
 document.querySelector('output').textContent=(cents/100).toFixed(2);
 const li=document.createElement('li');li.textContent=[(value/100).toFixed(2),...labels].join(' · ');
 document.querySelector('ul').prepend(li)
 }
 add(10000,['样例收入']);add(-3050,['样例支出']);
 document.querySelector('form').onsubmit=e=>{
 e.preventDefault();
 const [amount,...rest]=document.querySelectorAll('input');
 add(Math.round(Number(amount.value)*100),rest.map(f=>f.value));e.target.reset()
 }
 </script></html>`;
}
