"use strict";
let planMode=0, bill=[], failures=false;
$("prim").onclick=()=>{planMode=0;failures=false;refresh()};
$("kruskal").onclick=()=>{planMode=1;failures=false;refresh()};
$("scan").onclick=()=>{failures=!failures;refresh()};
$("bill").onclick=()=>linkTable("Selected links",bill);
function planning(){
  pressed("prim",!failures&&!planMode);
  pressed("kruskal",!failures&&!!planMode);
  $("scan").textContent=failures?"Back to cabling plan":"Check single failures";
  $("scan").disabled=!devices;
  $("bill").hidden=failures;
  if(failures){
    const edges=readLinks(W.critical()),cuts=read(W.cutDevices());
    $("budget").innerHTML=stat("Bridge links",edges.length)+stat("Critical devices",cuts.length);
    const bridges=edges.map(e=>e[0]+"–"+e[1]).join(", ");
    explain("Low-link DFS · O(V + E)","Checks all installed links. Losing any marked link or device increases the number of connected components. A minimum tree alone has no redundant links.");
    return loadFrames([{title:"Single failures · Installed network",
      result:bridges?"Bridge links · "+bridges:"No bridge links",
      detail:cuts?"Critical devices · "+[...cuts].map(c=>esc(displayName(c))).join(", "):"No critical devices.",
      scene:{edges,cuts,critical:true}}]);
  }
  const total=sum(links,3);
  bill=readLinks(W.spanning(planMode));
  const cost=W.totalCost(), components=W.components(),connected=components===1;
  $("bill").disabled=!bill.length;
  $("budget").innerHTML=stat("All links",number(total))+stat("Selected cost",number(cost))+
    stat("Cost reduction",total?((total-cost)*100/total).toFixed(1)+"%":"—")+
    stat("Components",components);
  explain(planMode?"Kruskal · O(E log E)":"Prim · O(V² + E)",
    (planMode?"Merge sort orders links by cost. Disjoint sets reject cycles.":"Grow each component by choosing the cheapest link across its boundary.")+
    " A tree has no backup links.");
  const frames=[{title:"Candidate network",result:links.length+" available links",detail:"Weights are installation costs."}];
  bill.forEach(([a,b,,c],i)=>{
    const edges=bill.slice(0,i+1);
    frames.push({title:(planMode?"Kruskal":"Prim")+" · Add "+a+" – "+b,
      result:chips([a,b],"—"),metrics:"Link cost "+number(c)+" · Running cost "+number(sum(edges,3)),
      detail:edges.map(e=>e[0]+"–"+e[1]).join(" &nbsp;·&nbsp; "),
      scene:{mark:edges.map(e=>e[0]+e[1]).join(""),edges}});
  });
  frames.push({title:connected?"Minimum spanning tree":"Minimum spanning forest",
    result:devices?bill.length+" links selected · Cost "+number(cost):"No devices",
    metrics:components+" component"+(connected?"":"s"),
    detail:!devices?"Add devices to plan a network.":connected?"Includes every device. Compare both algorithms to verify the minimum cost.":
      "Disconnected network. Add links between components to connect all devices.",
    scene:{mark:devices,edges:bill}});
  loadFrames(bill.length?frames:frames.slice(-1),bill.length?"Play construction":"");
}

function validNumber(el) {return el.value!=="" && el.checkValidity() && Number.isInteger(+el.value)}
for(const id of ["quantity","capacity","burst"]) $(id).oninput=refresh;
function slots(tick,n) {
  return Array.from({length:n},(_,i)=>{
    const tag=(tick.head===i?"H":"")+(tick.tail===i?"T":"");
    return `<div class="slot">${tick.slots[i]||"–"}<small>${tag}</small></div>`;
  }).join("");
}
function packets(){
  $("buffer").textContent=$("trafficStats").textContent="";
  explain("FIFO · O(1) per queue operation","Each ms, arrivals enter the source buffer before one packet leaves. A full buffer drops new arrivals. H marks the head and T the next write slot. Dijkstra chooses the fastest route.");
  if(!["quantity","capacity","burst"].every(id=>validNumber($(id))))
    return message("Check inputs","Use whole numbers","Packets 1–40 · Arrivals 1–8 · Slots 1–12");
  const path=search(2);
  if(!path || path.length<2) return message("Packet simulation",!path?"No route available":"Choose two different devices");
  const capacity=+$("capacity").value;
  const ticks=Array.from({length:W.packetRun(+$("quantity").value,+$("burst").value,capacity)},(_,i)=>{
    const at=j=>W.packetField(i,j);
    return {id:at(0),lost:at(1),wait:at(2),head:at(3),tail:at(4),size:at(5),
      slots:Array.from({length:capacity},(_,j)=>at(6+j))};
  });
  const edges=stepsOf(path), latency=sum(edges,2);
  // Jump over idle periods, preserving dispatch, arrival and first-packet hop times.
  const times=new Set();
  ticks.forEach((_,i)=>{times.add(i);times.add(i+latency)});
  let elapsed=0;
  for(const e of edges) {
    if(e[2]) times.add(elapsed+e[2]/2);
    elapsed+=e[2];
    times.add(elapsed);
  }
  const frames=[{title:"Ready to send",result:chips(path),detail:"Start playback to fill the queue.",
    scene:{mark:path,edges},update(){
      $("buffer").innerHTML=slots({slots:[],head:0,tail:0},capacity);
      $("trafficStats").innerHTML=stat("Delivered",0)+stat("Dropped",0);
    }}];
  for(const t of [...times].sort((a,b)=>a-b)){
    const sent=Math.min(Math.floor(t)+1,ticks.length),event=ticks[sent-1];
    const delivered=Math.max(0,Math.min(sent,Math.floor(t-latency)+1));
    const flights=[];
    for(let i=delivered;i<sent;++i){
      let age=t-i;
      for(let j=0;j<edges.length;++j){
        const ms=edges[j][2];
        if(age<ms) {flights.push([path[j],path[j+1],age/ms]);break}
        age-=ms;
      }
    }
    const mean=delivered ? latency+ticks.slice(0,delivered).reduce((n,e)=>n+e.wait,0)/delivered : null;
    frames.push({title:"Simulation · "+t+" ms",metrics:delivered+" delivered · "+event.lost+" dropped",
      result:chips(path),scene:{mark:path,edges,flights},
      detail:`<b>${flights.length} in transit</b> &nbsp;·&nbsp; Last dispatch #${event.id} waited ${event.wait} ms &nbsp;·&nbsp; Route ${latency} ms`,
      update(){
        $("buffer").innerHTML=slots(event,capacity);
        $("trafficStats").innerHTML=stat("In buffer",event.size+" / "+capacity)+stat("Delivered",delivered)+
          stat("Dropped",event.lost)+stat("Mean delivery",mean===null?"—":mean.toFixed(1)+" ms");
      }});
  }
  loadFrames(frames,"Simulate packets");
}

function treeLab() {
  const order=$("order").value.toUpperCase(),kind=$("kind").selectedIndex;
  $("treeStats").textContent="";
  explain(["BST · O(h) lookup","AVL · O(log V) lookup","Red-black · O(log V) lookup"][kind],
    ["Sorted keys can form a chain. Try the same order in a balanced tree.",
     "Single or double rotations keep child heights within one level.",
     "Left-leaning red links, rotations and color flips keep black heights equal."][kind]+
    " Enter every device ID once. Height counts levels.");
  if(!devices || [...order].sort().join("")!==devices) {
    return message("Device index",devices?"Use each ID once":"No devices",devices||"Add devices to build an index.");
  }
  W.treeReset(kind);
  const frames=[];
  for(const id of order) {
    W.insertKey(code(id));
    const nodes={};
    for(const c of devices) {
      const at=col=>W.treeInfo(code(c)-65,col);
      if(at(3)>0) nodes[c]={left:byId(at(0)),right:byId(at(1)),red:at(2)===1};
    }
    const height=W.treeInfo(-1,1),rotations=W.treeInfo(-1,2),comparisons=W.treeInfo(-1,3);
    const size=frames.length+1,root=byId(W.treeInfo(-1,0));
    const mark=read(W.treeSearch(code(id)));
    frames.push({title:"Insert "+id,result:chips(mark),metrics:"Root "+root+" · Height "+height,
      detail:"Search path after insertion · Order "+order.slice(0,size).split("").join(" "),
      scene:{nodes,root,height,size,mark},
      update(){
        $("treeStats").innerHTML=stat("Tree height",height)+stat("Rotations",rotations)+stat("Insertion comparisons",comparisons);
      }});
  }
  const path=read(W.treeSearch(code($("key").value)));
  const last=frames[frames.length-1];
  frames.push({...last,scene:{...last.scene,mark:path},title:"Lookup · "+$("key").value,result:chips(path),
    detail:path.length+" comparisons to find "+esc(displayName($("key").value))+" · Order "+[...order].join(" ")});
  loadFrames(frames,"Play insertions");
}
$("kind").onchange=$("key").onchange=$("order").oninput=refresh;
$("sortKeys").onclick=()=>{$("order").value=devices;refresh()};
$("shuffle").onclick=()=>{
  const ids=[...devices];
  for(let i=ids.length-1;i>0;--i) {
    const j=Math.floor(Math.random()*(i+1));
    [ids[i],ids[j]]=[ids[j],ids[i]];
  }
  $("order").value=ids.join(""); refresh();
};
function drawTree(){
  const {root,nodes,mark,size,height}=scene;
  legend([[mint,"Search path"],...($("kind").selectedIndex===2?[[rose,"Red"],["#8292aa","Black"]]:[])]);
  if(!root){ graph.innerHTML=""; return }
  graph.style.minWidth=(size*34+40)+"px";
  graph.style.minHeight=(height*56)+"px";
  const width=graph.clientWidth,heightPx=graph.clientHeight;
  const col=Math.min(92,(width-56)/Math.max(1,size-1));
  const row=Math.min(90,(heightPx-56)/Math.max(1,height-1));
  let idx=0,lines="",circles="";
  const radius=size>11?15:20;
  function place(id,depth){
    if(!id) return;
    const node=nodes[id],left=place(node.left,depth+1);
    const x=width/2+(idx++-(size-1)/2)*col,y=heightPx/2+(depth-(height-1)/2)*row;
    const right=place(node.right,depth+1);
    for(const child of [left,right]) if(child) {
      const on=mark.includes(id+child.id);
      lines+=`<line x1="${x}" y1="${y}" x2="${child.x}" y2="${child.y}" stroke="${on?mint:"#536888"}" stroke-width="${on?3:2}"/>`;
    }
    circles+=`<g transform="translate(${x} ${y})">
      <circle r="${radius}" fill="${node.red?"#9d2e4b":"#0b1120"}" stroke="${node.red?rose:"#8598b3"}" stroke-width="2"/>
      ${mark.includes(id)?`<circle r="${radius+4}" fill="none" stroke="${mint}" stroke-width="2"/>`:""}
      <text font-size="15" fill="white">${id}</text></g>`;
    return {x,y,id};
  }
  place(root,0);
  graph.innerHTML=lines+circles;
}
