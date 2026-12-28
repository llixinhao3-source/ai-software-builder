const $ = (id) => document.getElementById(id);

$("build").onclick = () => {
  $("save").hidden = true;
  $("preview").srcdoc = "";
  try {
    const fields = schema($("q").value),
      html = generate(fields);
    $("schema").textContent = ["金额", ...fields].join(" / ");
    $("preview").srcdoc = html;
    $("save").href = URL.createObjectURL(
      new Blob([html], { type: "text/html" }),
    );
    $("save").hidden = false;
  } catch (e) {
    $("schema").textContent = e.message;
  }
};
$("build").click();
