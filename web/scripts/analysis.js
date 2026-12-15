"use strict";
function table(title, cols, rows) {
  $("heading").textContent = title;
  $("table").innerHTML =
    "<table><tr>" +
    cols.map((c) => "<th>" + c + "</th>").join("") +
    "</tr>" +
    rows.map((row) => "<tr>" + row.map((v) => "<td>" + v + "</td>").join("") + "</tr>").join("") +
    "</table>";
  $("modal").showModal();
}
$("dismiss").onclick = () => $("modal").close();
$("list").onclick = () =>
  table(
    "Adjacency list",
    ["Device", "Neighbours in list order"],
    [...devices].map((c) => [c, [...read(W.traverse(2, code(c), 0))].join(" → ") || "Isolated"]),
  );
for (const [i, id] of ["merge", "quick"].entries())
  $(id).onclick = () => {
    if (!links.length) return message("Link analysis", "Add a link first.");
    table(
      (i ? "Quick" : "Merge") + " sort · Ascending cost",
      ["Link", "Cost", "Latency"],
      records(i + 1).map(([a, b, m, c]) => [a + " – " + b, c, m + " ms"]),
    );
  };
$("selectK").onclick = () => {
  const k = Number($("k").value);
  if (!links.length || !Number.isInteger(k) || k < 1 || k > links.length)
    return message(
      "Quickselect",
      links.length ? "Choose a rank from 1 to " + links.length : "Add a link first.",
    );
  const [a, b, ms, c] = records(3, k)[0];
  message("Quickselect · Rank " + k, a + " – " + b, ms + " ms latency  ·  Cost " + c);
  mark = a + b;
  route = true;
  draw();
};
