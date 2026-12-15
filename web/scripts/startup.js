"use strict";
$("device").replaceChildren(...[..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"].map((c) => new Option(c, c)));
W.edit(0);
sync(true);
choose(0);
run(true);
