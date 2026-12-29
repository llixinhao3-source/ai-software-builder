const $ = (id) => document.getElementById(id);

$("build").onclick = () => {
  $("save").hidden = true;
  $("preview").srcdoc = "";
  try {
    const fields = schema($("q").value),
      form = formFor($("q").value),
      html = generate(fields, form);
    $("schema").textContent = [form.label, ...fields].join(" / ");
    $("preview").srcdoc = html;
    $("save").href = URL.createObjectURL(
      new Blob([html], { type: "text/html" }),
    );
    $("save").hidden = false;
  } catch (e) {
    $("schema").textContent = e.message;
  }
};
forms.forEach((item, i) => $("scene").add(new Option(item.title, i)));
$("scene").onchange = () => {
  $("q").value = forms[$("scene").value].example;
  $("build").click();
};
$("scene").onchange();
