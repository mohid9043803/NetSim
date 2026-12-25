"use strict";
function table(title,cols,rows,caption="",bars=false){
  stop();
  $("heading").textContent=title;
  const max=bars?Math.max(...rows.map(r=>+r[2]),.0001):1;
  $("table").innerHTML="<table><thead><tr>"+cols.map(c=>"<th>"+esc(c)+"</th>").join("")+
    "</tr></thead><tbody>"+rows.map(row=>"<tr>"+row.map((value,i)=>
      `<td ${bars&&i===2?`class="bar-cell" style="--pct:${100*value/max}%"`:""}>${esc(value)}</td>`
    ).join("")+"</tr>").join("")+"</tbody></table><p>"+esc(caption)+"</p>";
  $("modal").showModal();
}
function linkTable(title,rows){
  table(title,["Link","Cost","Latency"],rows.map(([a,b,m,c])=>[displayName(a)+" – "+displayName(b),number(c),number(m)+" ms"]));
}
$("dismiss").onclick=()=>$("modal").close();
$("list").onclick=$("adj").onclick=()=>table("Adjacency list",["Device","Neighbours in list order"],
  [...devices].map(c=>[displayName(c),[...read(W.traverse(2,code(c),0))].join(" → ")||"Isolated"]),
  "The most recently connected link comes first. This list includes all installed links.");
$("hash").onclick=()=>table("Device hash table",["Bucket","Separate chain"],
  Array.from({length:11},(_,i)=>[i,[...read(W.hashChain(i))].join(" → ")||"—"]),
  "ASCII device ID modulo 11. Add A, L and W to see three devices in the same bucket.");
function analyze(){
  $("k").disabled=$("selectK").disabled=$("merge").disabled=$("quick").disabled=!links.length;
  $("bench").disabled=!devices;
  explain("Quickselect · Average O(E)","Rank 1 gives the lowest link latency. Equal weights take separate ranks. Merge sort preserves tie order, while quick sort may change it.");
  message("Link analysis",links.length+" links · Total cost "+number(sum(links,3)),
    "Sort by cost or select a latency rank to highlight one link.");
}
$("merge").onclick=()=>linkTable("Merge sort · Ascending cost",records(1));
$("quick").onclick=()=>linkTable("Quick sort · Ascending cost",records(2));
$("selectK").onclick=()=>{
  if(!validNumber($("k"))) return notify("Choose a rank from 1 to "+links.length);
  const e=records(3,+$("k").value)[0];
  useCost=false;
  loadFrames([{title:"Quickselect · Rank "+$("k").value,metrics:e[2]+" ms · Cost "+e[3],
    result:chips(e.slice(0,2),"—"),scene:{mark:e[0]+e[1],edges:[e]}}]);
};
function benchmark(){
  const a=code(A.value),b=code(B.value);
  const tests=[
    ["BFS","V + E",()=>W.route(0,a,b,0)],
    ["DFS","V + E",()=>W.route(1,a,b,0)],
    ["Dijkstra · Latency","(V + E) log V",()=>W.route(2,a,b,0)],
    ["Prim","V² + E",()=>W.spanning(0)],
    ["Kruskal","E log E",()=>W.spanning(1)],
    ["Failure check","V + E",()=>W.critical()],
    ["Merge sort","E log E",()=>W.analyze(1,0)],
    ["Quick sort","E² worst",()=>W.analyze(2,0)]
  ];
  if(links.length) tests.push(["Quickselect","E² worst",()=>W.analyze(3,Math.ceil(links.length/2))]);
  for(let kind=0;kind<3;++kind){
    const ids=[...devices].map(code);
    tests.push([["BST build","AVL build","Red-black build"][kind],kind?"V log V":"V² worst",
      ()=>{W.treeReset(kind);for(const id of ids) W.insertKey(id)}]);
  }
  const rows=tests.map(([name,complexity,fn])=>{
    let count=32, elapsed=0;
    do{
      count*=2;
      const start=performance.now();
      for(let i=0;i<count;++i) fn();
      elapsed=performance.now()-start;
    }while(elapsed<2&&count<32768);
    const samples=Array.from({length:5},()=>{
      const start=performance.now();
      for(let i=0;i<count;++i) fn();
      return (performance.now()-start)*1000/count;
    });
    return [name,complexity,samples.sort((x,y)=>x-y)[2].toFixed(3),count];
  });
  return rows;
}
$("bench").onclick=()=>{
  $("bench").disabled=true;
  setTimeout(()=>{
    try {
      if(page==="analysis"&&devices)
        table("Performance · "+devices.length+" devices, "+links.length+" links",
          ["Algorithm","Growth","µs / run","Runs / batch"],benchmark(),
          `Median of five warmed batches including WebAssembly calls, excluding drawing. Routes use ${A.value} to ${B.value}. Tree builds use sorted IDs. V counts devices and E counts links. Results vary by machine and timer resolution.`,true);
    }finally{$("bench").disabled=!devices}
  },30);
};
