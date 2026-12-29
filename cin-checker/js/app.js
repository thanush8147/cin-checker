const $ = id => document.getElementById(id);
const FIELDS = [["Entity","entity"],["Listing","listing"],["State","state"],["Year","year"],["Company type","type"],["Industry code","industry"],["Registration no.","reg"]];
let results = [], limit = 100;

const value = (r, key) => r[key] || (r.entity === "LLP" ? "Not in an LLPIN" : "Not readable");
const el = (tag, text, cls) => { const e = document.createElement(tag); e.textContent = text; if (cls) e.className = cls; return e; };

function visible() {
  const kind = $("kind").value, q = $("search").value.trim().toLowerCase();
  return results.filter(r =>
    (kind === "all" || (kind === "valid" && r.valid) || (kind === "invalid" && !r.valid) || r.entity === kind || r.listing === kind) &&
    [r.id, r.state, r.year, r.type].join(" ").toLowerCase().includes(q));
}

function render() {
  const rows = visible();
  $("results").replaceChildren(...rows.slice(0, limit).map(r => {
    const li = el("li", "", r.valid ? "" : "bad"), dl = el("dl", "");
    li.append(el("div", r.id, "num"), el("strong", r.valid ? "Valid format" : "Invalid", "status"));
    r.errors.forEach(e => li.append(el("div", e, "errors")));
    if (r.entity !== "Unknown") FIELDS.forEach(([label, key]) => {
      const box = el("div", ""); box.append(el("dt", label), el("dd", value(r, key))); dl.append(box);
    });
    li.append(dl);
    return li;
  }));
  $("more").hidden = rows.length <= limit;
  if (results.length && !rows.length) $("results").append(el("li", "No results match this filter."));
}

function run() {
  results = checkList($("input").value);
  limit = 100;
  const ok = results.filter(r => r.valid).length;
  $("summary").textContent = results.length ? `${results.length} checked: ${ok} valid, ${results.length - ok} invalid.` : "Paste at least one CIN or LLPIN, then check.";
  $("filters").hidden = $("csv").hidden = !results.length;
  render();
}

$("check").onclick = run;
$("sample").onclick = () => { $("input").value = "L17110MH1973PLC019786\nAAA-1234\nU12345XX2030PTC000001"; run(); };
$("kind").onchange = $("search").oninput = () => { limit = 100; render(); };
$("more").onclick = () => { limit += 100; render(); };
$("csv").onclick = () => {
  const cell = v => `"${String(v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
  const rows = [["Number","Valid",...FIELDS.map(f => f[0]),"Errors"],
    ...visible().map(r => [r.id, r.valid ? "Yes" : "No", ...FIELDS.map(f => value(r, f[1])), r.errors.join(" ")])];
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([rows.map(x => x.map(cell).join(",")).join("\n")], {type:"text/csv"}));
  a.download = "cin-results.csv"; a.click();
};
