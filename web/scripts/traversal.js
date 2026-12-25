"use strict";
const choices = [
  ["Fewest hops","Breadth-first search","route","O(V + E)","Explore each level with a FIFO queue. This minimizes the number of links."],
  ["Reachability","Depth-first search","branch","O(V + E)","Follow one branch at a time. Visit order can jump between branches when DFS backtracks."],
  ["Lowest latency","Dijkstra","clock","O((V + E) log V)","Choose the smallest known delay from a binary min-heap. Equal delays favor fewer hops."],
  ["Lowest cost","Dijkstra","coin","O((V + E) log V)","Minimize the sum of link costs. Equal costs favor fewer hops."]
];
let sequence=[], index=0, timer=null, action="";
const chips=(s,separator="→")=>'<div class="chipset">'+[...s].map(c=>`<span class="chip">${c}</span>`).join(`<span class="arrow">${separator}</span>`)+'</div>';
const stat=(label,value)=>`<div class="stat"><span>${label}</span><strong>${value}</strong></div>`;
function explain(title,text) { $("explain").innerHTML=`<b>${title}</b>${text}`; }
function controls() {
  const playing=timer!==null;
  $("play").innerHTML=icon(playing?"pause":"play");
  $("play").setAttribute("aria-label",playing?"Pause":"Play");
  $("run").innerHTML=icon(playing?"pause":"play")+(playing?"Pause":action);
  $("prev").disabled=index<=0;
  $("next").disabled=index>=sequence.length-1;
}
function stop(){
  clearTimeout(timer);
  timer=null;
  controls();
}
function show(i) {
  index=i;
  const f=sequence[i];
  scene=f.scene||{};
  $("title").textContent=f.title;
  $("result").innerHTML=f.result;
  $("metrics").textContent=f.metrics||"";
  $("detail").innerHTML=f.detail||"";
  $("detail").hidden=!f.detail;
  $("progress").textContent=(i+1)+" / "+sequence.length;
  $("step").value=i;
  if(f.update) f.update();
  controls();
  draw();
}
function loadFrames(items,label="",initial=items.length-1) {
  stop();
  action=label;
  sequence=items;
  $("timeline").hidden=items.length<2;
  $("step").max=items.length-1;
  $("run").hidden=!label;
  show(initial);
}
function message(title,result,detail=""){
  loadFrames([{title,result,detail}]);
}
function play(){
  if(timer!==null) {stop();return}
  if(sequence.length<2) return;
  if(index===sequence.length-1) show(0);
  const advance=()=>{
    show(index+1);
    if(index===sequence.length-1) stop();
    else timer=setTimeout(advance,+$("speed").value);
  };
  timer=setTimeout(advance,+$("speed").value);
  controls();
}
$("play").onclick=$("run").onclick=play;
$("prev").onclick=()=>{stop();show(index-1)};
$("next").onclick=()=>{stop();show(index+1)};
$("step").oninput=e=>{stop();show(+e.target.value)};
function search(type,log=false) {
  return read(W.route(type,code(A.value),code(B.value),+log));
}
function summary(path,id) {
  if(!path) return "No route";
  if(id===1) return path.length+" reached";
  const parts=stepsOf(path);
  return id===2 ? number(sum(parts,2))+" ms" : id===3 ? number(sum(parts,3))+" units" :
    parts.length+(parts.length===1?" hop":" hops");
}
function routes() {
  const dfs=method===1;
  $("to").hidden=$("swap").hidden=dfs;
  const original=failed?search(method):"";
  if(failed) W.outage(code(failed[0]),code(failed[1]));
  const paths=choices.map((_,i)=>search(i));
  $("choices").innerHTML=[2,0,3,1].map(i=>{
    const [name,description,pic]=choices[i];
    return `<button class="choice" aria-pressed="${i===method}" data-type="${i}">
      ${icon(pic)}<span>${name}<small>${description}</small></span>
      <span class="score">${summary(paths[i],i)}</span></button>`;
  }).join("");
  $("impact").textContent=failed?"Without "+failed.split("").join("–")+" · "+summary(original,method)+" → "+summary(paths[method],method):"";
  const [goal,name,,complexity,description]=choices[method];
  explain(name+" · "+complexity,description);
  const path=search(method,true), frames=[], tree=[];
  let seen="";
  for(let i=0;i<W.frameCount();++i){
    const u=byId(W.frame(i,0)), parent=byId(W.frame(i,1)), distance=W.frame(i,2);
    const queue=read(W.frame(i,3));
    const entries=[...queue].map((id,j)=>method<2?id:id+" ("+number(W.frame(i,j+4))+")");
    seen+=u;
    if(parent) tree.push(link(parent,u));
    const kind=dfs?"Call stack":method===0?"FIFO queue":"Min-heap";
    const unit=[distance===1?" hop":" hops",distance===1?" level":" levels"," ms"," cost"][method];
    frames.push({title:name+" · Exploring "+u,metrics:"From "+A.value+" · "+number(distance)+unit,
      result:chips(seen,"·"),detail:`<b>${kind}</b> &nbsp;${entries.join(" · ")||"Empty"} &nbsp; / &nbsp; <b>Parent</b> ${parent||"Root"}`,
      scene:{seen,mark:u,current:u,pending:dfs?"":queue,edges:tree.slice()}});
  }
  const parts=dfs?tree:stepsOf(path);
  const metrics=dfs?path.length+" of "+devices.length+" reached":
    path?summary(path,0)+"   ·   "+summary(path,2)+"   ·   Cost "+number(sum(parts,3)):"";
  frames.push({title:goal+" · "+name,metrics,
    result:path?chips(path,dfs?"·":"→"):devices?"No route available":"No devices",
    detail:!devices?"Use Edit network to add devices.":!path?"Check links and outages.":dfs?
      "Visit order · The highlighted edges form the DFS tree.":
      `<b>Processing order</b> &nbsp;${[...seen].join(" · ")} &nbsp; / &nbsp; ${seen.length} processed`,
    scene:{mark:path,edges:parts}});
  loadFrames(frames,frames.length>1?"Play search":"");
}
$("choices").onclick=e=>{
  const button=e.target.closest("[data-type]");
  if(!button) return;
  method=+button.dataset.type;
  useCost=method===3;
  refresh();
};
$("outage").onchange=()=>{failed=$("outage").value;refresh()};
function refresh(){
  stop();
  W.outage(0,0);
  $("ends").hidden=!["routes","traffic","edit"].includes(page);
  $("to").hidden=$("swap").hidden=false;
  $("hint").textContent=page==="trees"?"Step through insertions to inspect rotations.":
    "Drag devices to rearrange · Select a link to edit it";
  ({routes,plan:planning,traffic:packets,trees:treeLab,edit:editPanel,analysis:analyze})[page]();
}
function openPage(id){
  page=id;
  failures=false;
  failed="";
  $("outage").value="";
  $("panelTitle").textContent=pageNames[id];
  for(const btn of document.querySelectorAll("[data-page]")){
    const key=btn.dataset.page, on=key===id;
    btn.setAttribute("aria-pressed",String(on));
    $(key==="edit"?"editPanel":key).hidden=!on;
  }
  useCost=page==="plan"||page==="routes"&&method===3;
  refresh();
}
document.querySelectorAll("[data-page]").forEach(btn=>btn.onclick=()=>openPage(btn.dataset.page));
A.onchange=B.onchange=refresh;
$("swap").onclick=()=>{[A.value,B.value]=[B.value,A.value];refresh()};
