"use strict";
$("save").onclick = () => {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify({ devices, links }, null, 2)], { type: "application/json" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = "network.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
$("openFile").onclick = () => $("file").click();
$("file").onchange = async (e) => {
  const f = e.target.files[0];
  if (!f) return;
  e.target.value = "";
  try {
    if (f.size > 1000000) throw Error();
    const g = JSON.parse(await f.text()),
      valid = (c) => typeof c === "string" && /^[A-Z]$/.test(c);
    if (
      typeof g.devices !== "string" ||
      g.devices.length > 26 ||
      !Array.isArray(g.links) ||
      g.links.length > 325
    )
      throw Error();
    W.stage(0);
    for (const c of g.devices) if (!valid(c) || !W.stage(1, code(c))) throw Error();
    for (const row of g.links) {
      if (!Array.isArray(row) || row.length !== 4) throw Error();
      const [a, b, m, c] = row;
      if (
        !valid(a) ||
        !valid(b) ||
        ![m, c].every((v) => Number.isInteger(v) && v >= 0 && v <= 2147483647) ||
        !W.stage(2, code(a), code(b), m, c)
      )
        throw Error();
    }
    change(8);
  } catch {
    message("Import failed", "Invalid network file", "Your network was preserved.");
  }
};
