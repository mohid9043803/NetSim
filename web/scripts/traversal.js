"use strict";
function message(title, body, info = "") {
  clearInterval(timer);
  mark = "";
  last = null;
  $("replay").hidden = true;
  $("resultTitle").textContent = title;
  $("result").textContent = body;
  $("detail").textContent = info;
  draw();
}
function animate(seq, asPath, instant = false) {
  clearInterval(timer);
  last = [seq, asPath];
  route = asPath;
  $("replay").hidden = false;
  const render = (i) => {
    mark = seq.slice(0, i);
    draw();
    $("result").innerHTML = [...mark]
      .map((c) => "<span class=chip>" + c + "</span>")
      .join(asPath ? "<span class=arrow>→</span>" : " ");
  };
  if (instant || seq.length < 2) return render(seq.length);
  let i = 1;
  render(i);
  timer = setInterval(
    () => {
      render(++i);
      if (i >= seq.length) clearInterval(timer);
    },
    Number($("speed").value),
  );
}
$("replay").onclick = () => {
  if (last) animate(...last);
};
function run(instant = false) {
  const seq = read(W.traverse(mode, code(A.value), code(B.value))),
    ms = mode ? 0 : W.delay();
  if (!seq)
    return message(
      "Traversal",
      devices ? "No route found" : "No devices",
      "Check the selected devices and links.",
    );
  message(
    mode ? "DFS · Visit order" : "BFS · Fewest hops",
    "",
    mode
      ? seq.length + " of " + devices.length + " devices reachable"
      : seq.length - 1 + " hops  ·  " + ms + " ms total latency",
  );
  animate(seq, !mode, instant);
}
function choose(m) {
  mode = m;
  $("bfs").classList.toggle("active", !m);
  $("dfs").classList.toggle("active", !!m);
  $("explain").innerHTML = m
    ? "<b>Depth-first search</b>Explore each branch before backtracking. The result shows visit order, so consecutive devices may have no direct link."
    : "<b>How BFS works</b>A queue explores the network one level at a time. BFS minimizes hops, even when a longer route has lower latency.";
  $("to").hidden = $("swap").hidden = !!m;
}
$("bfs").onclick = () => {
  choose(0);
  run(true);
};
$("dfs").onclick = () => {
  choose(1);
  run(true);
};
$("run").onclick = () => run();
