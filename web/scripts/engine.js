"use strict";
const $ = (id) => document.getElementById(id);
const icons = {
  down: "m6 9 6 6 6-6",
  close: "M6 6l12 12M6 18 18 6",
  route: "M6 4a3 3 0 1 0 0 6 3 3 0 1 0 0-6Zm12 10a3 3 0 1 0 0 6 3 3 0 1 0 0-6ZM9 7h8a2.5 2.5 0 0 1 0 5H7a2.5 2.5 0 0 0 0 5h8",
  tree: "M10 3h4v4h-4zM3 17h4v4H3zm14 0h4v4h-4zM12 7v5m-7 5v-5h14v5",
  branch: "M10 2h4v4h-4zM3 11h4v4H3zm14 0h4v4h-4zM11 6l-5 5m7-5 5 5M5 15v6m14-6v6M4 21h2m12 0h2",
  box: "m3 7 9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10M8 4l9 5",
  chart: "M3 3v18h18M8 16v-5m5 5V5m5 11V8",
  edit: "M4 16 17 3l4 4L8 20l-5 1zM14 6l4 4",
  prev: "M5 5v14m14-14L9 12l10 7Z",
  next: "M19 5v14M5 5l10 7-10 7Z",
  pause: "M8 5v14m8-14v14",
  clock: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 6v6l4 2",
  coin: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM15 8h-4a2 2 0 0 0 0 4h2a2 2 0 0 1 0 4H9m3-10v2m0 8v2",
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
const icon = id => '<svg aria-hidden="true" class="ico" viewBox="0 0 24 24"><path d="' + icons[id] + '"/></svg>';
document.querySelectorAll("[data-i]").forEach(el => el.outerHTML = icon(el.dataset.i));
const W = new WebAssembly.Instance(
  new WebAssembly.Module(Uint8Array.from(atob(binary), (c) => c.charCodeAt(0))),
).exports;
W._initialize();
$("status").textContent = "C++ / WebAssembly · Running locally";
$("status").className = "ready";
const code = (c) => c.charCodeAt(0) || 0,
  chr = (n) => String.fromCharCode(n);
function read(p) {
  const bytes = new Uint8Array(W.memory.buffer);
  return new TextDecoder().decode(bytes.subarray(p, bytes.indexOf(0, p)));
}
function records(mode = 0, k = 1) {
  return readLinks(W.analyze(mode, k));
}
function readLinks(n) {
  return Array.from({ length: n }, (_, i) => [
    chr(W.field(i, 0)),
    chr(W.field(i, 1)),
    W.field(i, 2),
    W.field(i, 3),
  ]);
}
