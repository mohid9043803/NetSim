"use strict";
let tab = 0;
const tabs = [...document.querySelectorAll("nav button")];
tabs.forEach(
  (btn, i) =>
    (btn.onclick = () => {
      tab = i;
      tabs.forEach((b) => b.classList.toggle("active", b === btn));
      $("routes").hidden = $("runPanel").hidden = i !== 0;
      $("ends").hidden = i === 2;
      $("editPanel").hidden = i !== 1;
      $("analysis").hidden = i !== 2;
      $("to").hidden = $("swap").hidden = i === 0 && !!mode;
      if (!i) run(true);
      else
        message(
          "Network",
          i === 1 ? "Edit devices and links" : "Analyze network links",
          i === 1 ? "Links work in both directions." : "Cost and latency are independent weights.",
        );
    }),
);
A.onchange = B.onchange = () => {
  if (!tab) run(true);
};
$("swap").onclick = () => {
  [A.value, B.value] = [B.value, A.value];
  A.onchange();
};
function sync(reset = false) {
  devices = read(W.snapshot());
  links = records();
  for (const el of [A, B]) {
    const old = el.value;
    el.replaceChildren(...[...devices].map((c) => new Option(c, c)));
    el.value =
      !reset && old && devices.includes(old)
        ? old
        : (el === A ? devices[0] : devices.slice(-1)) || "";
  }
  $("device").value = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"].find((c) => !devices.includes(c)) || "A";
  $("count").innerHTML =
    "<b>" + devices.length + "</b> devices &nbsp; / &nbsp; <b>" + links.length + "</b> links";
  $("undo").disabled = !historyDepth;
  $("redo").disabled = !forward;
  $("k").max = links.length;
  $("k").value = Math.max(1, Math.min(links.length, Number($("k").value) || 1));
  if (reset || [...devices].some((c) => !coords[c])) resetLayout();
  else draw();
}
function change(op, a = A.value, b = B.value) {
  let ms = Number($("ms").value),
    cost = Number($("cost").value);
  if (op === 3 && ["ms", "cost"].some((id) => !$(id).value || !$(id).checkValidity()))
    return message("Invalid weight", "Use integers from 0 to 99999.");
  if (!W.edit(op, code(a), code(b), ms, cost))
    return message(
      "Edit declined",
      [
        "",
        "Device already exists",
        "Device does not exist",
        "Choose distinct devices without an existing link",
        "No link between these devices",
      ][op] || "No change",
    );
  if (op === 6) {
    historyDepth--;
    forward++;
  } else if (op === 7) {
    historyDepth++;
    forward--;
  } else {
    historyDepth++;
    forward = 0;
  }
  sync(op === 0 || op === 8);
  message(
    "Network",
    [
      "Demo restored",
      "Device " + a + " added",
      "Device " + a + " removed",
      "Link " + a + " – " + b + " added",
      "Link " + a + " – " + b + " removed",
      "Network cleared",
      "Edit undone",
      "Edit restored",
      "Network loaded",
    ][op],
  );
  if (!op) tabs[0].click();
}
for (const [i, id] of [
  "demo",
  "addNode",
  "removeNode",
  "addLink",
  "cut",
  "clear",
  "undo",
  "redo",
].entries())
  $(id).onclick = () => change(i, i === 1 || i === 2 ? $("device").value : A.value);
