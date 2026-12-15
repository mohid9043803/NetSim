"use strict";
const $ = (id) => document.getElementById(id);
const icons = {
  open: "M3 18V5h7l3 3h8v3M2 20l3-9h17l-3 9Z",
  save: "M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5",
  undo: "M4 10h10a6 6 0 010 12M9 5l-5 5 5 5",
  redo: "M20 10H10a6 6 0 000 12M15 5l5 5-5 5",
  list: "M8 6h13M8 12h13M8 18h13M3 6h1M3 12h1M3 18h1",
  reset: "M3 11a9 9 0 119 10 9 9 0 01-8-5M3 4v7h7",
  trash: "M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7",
  fit: "M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5",
  swap: "M3 8h17l-4-4M21 16H4l4 4",
  play: "M6 4l13 8-13 8Z",
};
document
  .querySelectorAll("[data-icon]")
  .forEach((b) =>
    b.insertAdjacentHTML(
      "afterbegin",
      '<svg class="ico" viewBox="0 0 24 24"><path d="' + icons[b.dataset.icon] + '"/></svg>',
    ),
  );
const W = new WebAssembly.Instance(
  new WebAssembly.Module(Uint8Array.from(atob(binary), (c) => c.charCodeAt(0))),
).exports;
W._initialize();
$("status").innerHTML =
  "<span class=green>●</span> &nbsp; C++ / WebAssembly &nbsp; · &nbsp; Local computation";
const code = (c) => c.charCodeAt(0) || 0,
  chr = (n) => String.fromCharCode(n);
function read(p) {
  const bytes = new Uint8Array(W.memory.buffer);
  return new TextDecoder().decode(bytes.subarray(p, bytes.indexOf(0, p)));
}
function records(mode = 0, k = 1) {
  const n = W.analyze(mode, k);
  return Array.from({ length: n }, (_, i) => [
    chr(W.field(i, 0)),
    chr(W.field(i, 1)),
    W.field(i, 2),
    W.field(i, 3),
  ]);
}
