"use strict";
let devices = "",
  links = [],
  coords = {},
  mode = 0,
  mark = "",
  route = true,
  timer,
  drag = null,
  historyDepth = 0,
  forward = 0,
  last = null;
const graph = $("graph"),
  A = $("a"),
  B = $("b");
function resetLayout() {
  coords = {};
  if (devices === "ABCDE")
    coords = { A: [0.12, 0.51], B: [0.49, 0.17], C: [0.29, 0.82], D: [0.7, 0.82], E: [0.88, 0.51] };
  else
    [...devices].forEach((id, i) => {
      const angle = (i * Math.PI * 2) / devices.length - Math.PI / 2,
        r = devices.length === 1 ? 0 : 0.395;
      coords[id] = [0.5 + r * Math.cos(angle), 0.5 + r * Math.sin(angle)];
    });
  draw();
}
function draw() {
  const w = graph.clientWidth,
    h = graph.clientHeight,
    r = Math.min(
      w < 500 ? 18 : 26,
      Math.max(10, (Math.min(w, h) * 1.04) / Math.max(1, devices.length)),
    );
  const pt = (id) => [coords[id][0] * (w - 2 * r) + r, coords[id][1] * (h - 102) + 51];
  let plain = "",
    lit = "",
    labels = "",
    nodes = "";
  for (let [a, b, ms, cost] of links) {
    const [x, y] = pt(a),
      [u, v] = pt(b),
      on = route && (mark.includes(a + b) || mark.includes(b + a));
    const line =
      '<line x1="' +
      x +
      '" y1="' +
      y +
      '" x2="' +
      u +
      '" y2="' +
      v +
      '" stroke="' +
      (on ? "#62ecc4" : "#607594") +
      '" stroke-width="' +
      (on ? 4 : 2) +
      '"><title>' +
      a +
      "–" +
      b +
      " · " +
      ms +
      " ms · Cost " +
      cost +
      "</title></line>";
    if (on) lit += line;
    else plain += line;
    let width = String(ms).length * 8 + 20;
    if (links.length <= 35)
      labels +=
        '<g transform="translate(' +
        (x + u) / 2 +
        " " +
        (y + v) / 2 +
        ')"><rect x="' +
        -width / 2 +
        '" y="-12" rx="7" width="' +
        width +
        '" height="24" fill="#121b2b" stroke="' +
        (on ? "#3da990" : "#42546c") +
        '"/><text y="5" fill="' +
        (on ? "#69f2cd" : "#c6d2e6") +
        '" font-size="13">' +
        ms +
        "</text></g>";
  }
  for (let id of devices) {
    const [x, y] = pt(id),
      on = mark.includes(id);
    nodes +=
      '<g class="device" data-id="' +
      id +
      '" transform="translate(' +
      x +
      " " +
      y +
      ')"><title>Device ' +
      id +
      '</title><circle r="' +
      (r + 6) +
      '" fill="' +
      (on ? "#60ffcb20" : "#6b95cb18") +
      '"/><circle r="' +
      r +
      '" fill="' +
      (on ? "#62ecc4" : "#243652") +
      '" stroke="' +
      (on ? "#aaffec" : "#8aa5cb") +
      '" stroke-width="2"/><text y=".35em" font-size="' +
      Math.min(r, 19) +
      '" font-weight="bold" fill="' +
      (on ? "#0a322c" : "#f3f7ff") +
      '">' +
      id +
      "</text></g>";
  }
  graph.innerHTML = '<g text-anchor="middle">' + plain + lit + labels + nodes + "</g>";
  if (!devices)
    graph.innerHTML =
      '<text x="50%" y="50%" text-anchor="middle" fill="#afbed4">Use Edit to add devices</text>';
}
graph.onpointerdown = (e) => {
  const target = e.target.closest("[data-id]");
  if (!target) return;
  drag = target.dataset.id;
  graph.setPointerCapture(e.pointerId);
};
graph.onpointermove = (e) => {
  if (!drag) return;
  const b = graph.getBoundingClientRect(),
    clamp = (n) => Math.max(0.035, Math.min(0.965, n));
  const r = Math.min(
    b.width < 500 ? 18 : 26,
    Math.max(10, (Math.min(b.width, b.height) * 1.04) / devices.length),
  );
  coords[drag] = [
    clamp((e.clientX - b.left - r) / (b.width - 2 * r)),
    clamp((e.clientY - b.top - 51) / (b.height - 102)),
  ];
  draw();
};
graph.onlostpointercapture = graph.onpointercancel = graph.onpointerup = () => (drag = null);
new ResizeObserver(draw).observe(graph);
$("fit").onclick = resetLayout;
