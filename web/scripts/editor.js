"use strict";
const past=[], future=[];
let toastTimer;
function notify(text){
  $("notice").textContent=text;
  $("notice").hidden=false;
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>$("notice").hidden=true,3200);
}
function options(el,ids,previous,defaultValue) {
  el.replaceChildren(...[...ids].map(c=>new Option(displayName(c),c)));
  el.value=ids.includes(previous)&&previous?previous:defaultValue||"";
}
function sync(reset=false){
  devices=read(W.snapshot());
  links=records();
  options(A,devices,!reset?A.value:"",devices[0]);
  options(B,devices,!reset?B.value:"",devices.slice(-1));
  options($("key"),devices,!reset?$("key").value:"",devices.slice(-1));
  $("projectName").textContent=project;
  $("device").value=[...alphabet].find(c=>!devices.includes(c))||"A";
  $("order").value=devices;
  $("undo").disabled=!past.length;
  $("redo").disabled=!future.length;
  $("k").max=links.length;
  $("k").value=Math.max(1,Math.min(links.length,+$("k").value||1));
  $("outage").replaceChildren(new Option("All links online",""),...links.map(([a,b])=>
    new Option(displayName(a)+" – "+displayName(b),edgeKey(a,b))));
  failed="";
  if([...devices].some(c=>!coords[c])) resetLayout();
}
function metadata() {
  return {names:{...names},coords:{...coords},project};
}
// Pair layout metadata with the C++ undo stacks, including file imports.
function edit(op,a="",b="",ms=0,cost=0,meta=metadata(),initial=false){
  const before=metadata();
  if(!W.edit(op,code(a),code(b),ms,cost)) return notify("Unable to apply this edit.");
  if(op===6){future.push(before);meta=past.pop()}
  else if(op===7){past.push(before);meta=future.pop()}
  else if(!initial){past.push(before);future.length=0}
  ({names,coords,project}=meta);
  sync(op===8||op===5);
  openPage(op===8?"routes":page);
  if(op===6||op===7) notify(op===6?"Edit undone":"Edit restored");
}
function deviceFields(){
  const id=$("device").value, exists=devices.includes(id);
  $("location").value=names[id]||"";
  $("addNode").textContent=exists?"Rename":"Add device";
  $("removeNode").disabled=!exists;
}
function editPanel(){
  const e=link(A.value,B.value);
  $("addLink").textContent=e?"Update link":"Add link";
  $("addLink").disabled=!A.value||!B.value||A.value===B.value;
  $("cut").disabled=!e;
  $("clear").disabled=!devices;
  if(e){
    $("ms").value=e[2];
    $("cost").value=e[3];
  }
  deviceFields();
  explain("Undirected network","Select a link to edit its weights. Removing a device also removes its links. Undo restores both.");
  if(!devices) return message("Empty network","Add your first device");
  loadFrames([{title:e?"Selected link":"Link editor",result:chips([A.value,B.value],"—"),
    metrics:e?e[2]+" ms · Cost "+e[3]:"",
    detail:A.value===B.value?"Choose two distinct devices.":e?"Updates apply in both directions.":"No direct link yet.",
    scene:{mark:A.value+B.value,edges:e?[e]:[]}}]);
}
$("device").replaceChildren(...[...alphabet].map(c=>new Option(c,c)));
$("device").onchange=deviceFields;
$("addLink").onclick=()=>{
  if(!validNumber($("ms"))||!validNumber($("cost"))) return notify("Use nonnegative integers up to 2,147,483,647.");
  edit(link(A.value,B.value)?9:3,A.value,B.value,+$("ms").value,+$("cost").value);
};
$("cut").onclick=()=>edit(4,A.value,B.value);
$("addNode").onclick=()=>{
  const id=$("device").value, meta=metadata();
  meta.names[id]=$("location").value.trim();
  if(devices.includes(id)) {
    if(meta.names[id]===(names[id]||"")) return notify("Enter a different location name.");
    edit(10,"","",0,0,meta);
    $("device").value=id;deviceFields();
    return;
  }
  // Choose the least crowded free grid point without moving existing devices.
  let best=-1;
  for(const x of [.5,.16,.84,.33,.67,.05,.95])
    for(const y of [.5,.08,.92,.29,.71]){
      const space=Math.min(Infinity,...Object.values(coords).map(([u,v])=>Math.hypot((x-u)*1.6,y-v)));
      if(space>best){best=space;meta.coords[id]=[x,y]}
    }
  edit(1,id,"",0,0,meta);
  if(devices.length>1){B.value=id;refresh()}
};
$("removeNode").onclick=()=>{
  const id=$("device").value,meta=metadata();
  delete meta.names[id];delete meta.coords[id];
  edit(2,id,"",0,0,meta);
};
$("undo").onclick=()=>edit(6);
$("redo").onclick=()=>edit(7);
$("clear").onclick=()=>edit(5,"","",0,0,{names:{},coords:{},project:"Untitled network"});
document.addEventListener("keydown",e=>{
  if(e.key==="Escape") $("presets").hidden=true;
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="z" && !$("modal").open &&
    !e.target.closest("input,select")){
    e.preventDefault();$(e.shiftKey?"redo":"undo").click();
  }
});
