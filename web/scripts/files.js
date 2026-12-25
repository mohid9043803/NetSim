"use strict";
const examples={
  campus:{project:"Campus network",devices:"ABCDEFG",
    names:{A:"Library",B:"Admin",C:"Science",D:"Hostel",E:"Data center",F:"Engineering",G:"Gateway"},
    links:[["A","B",8,4],["A","C",3,7],["A","D",6,3],["B","C",5,1],
      ["B","E",9,5],["C","E",2,6],["C","F",7,2],["D","F",4,3],
      ["E","F",4,2],["E","G",4,8],["F","G",3,2]]},
  demo:{project:"Classic demo",devices:"ABCDE",
    links:[["A","B",4,1],["A","C",1,7],["B","C",1,2],["B","D",3,5],["C","D",8,3],["D","E",2,1],["B","E",9,9]]},
  branch:{project:"Branch offices",devices:"ABCDEF",
    names:{A:"Main office",B:"Finance",C:"Sales",D:"Regional hub",E:"North",F:"South"},
    links:[["A","B",3,2],["A","C",6,1],["B","C",1,4],["C","D",12,9],["D","E",2,2],["D","F",3,3],["E","F",2,2]]}
};
function loadNetwork(g,initial=false){
  const valid=c=>typeof c==="string"&&/^[A-Z]$/.test(c);
  if(typeof g?.devices!=="string"||g.devices.length>26||!Array.isArray(g.links)||g.links.length>325)
    throw Error("Invalid network");
  const meta={project:typeof g.project==="string"&&g.project.trim()?g.project.trim().slice(0,40):"Imported network",
    names:{},coords:{}};
  W.stage(0);
  for(const c of g.devices){
    if(!valid(c)||!W.stage(1,code(c))) throw Error("Invalid device");
    const name=g.names?.[c],pt=g.coords?.[c];
    if(typeof name==="string") meta.names[c]=name.trim().slice(0,20);
    if(Array.isArray(pt)&&pt.length===2&&pt.every(x=>Number.isFinite(x)&&x>=0&&x<=1)) meta.coords[c]=pt;
  }
  for(const row of g.links){
    if(!Array.isArray(row)||row.length!==4) throw Error("Invalid link");
    const [a,b,m,c]=row;
    if(!valid(a)||!valid(b)||![m,c].every(x=>Number.isInteger(x)&&x>=0&&x<=2147483647)||
      !W.stage(2,code(a),code(b),m,c)) throw Error("Invalid endpoint or weight");
  }
  edit(8,"","",0,0,meta,initial);
}
$("save").onclick=()=>{
  const blob=new Blob([JSON.stringify({devices,links,...metadata()},null,2)],{type:"application/json"});
  const a=document.createElement("a");
  a.href=URL.createObjectURL(blob);
  a.download="network.json";
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
};
$("openFile").onclick=()=>$("file").click();
$("file").onchange=async e=>{
  const f=e.target.files[0];
  e.target.value="";
  if(!f) return;
  try {
    if(f.size>1000000) throw Error("Too large");
    loadNetwork(JSON.parse(await f.text()));
  }catch{notify("Invalid file. The current network was preserved.")}
};
$("examples").onclick=()=>$("presets").hidden=!$("presets").hidden;
for(const [id,g] of Object.entries(examples)) $(id).onclick=()=>loadNetwork(g);
document.addEventListener("click",e=>{if(!e.target.closest("#examples")) $("presets").hidden=true});
