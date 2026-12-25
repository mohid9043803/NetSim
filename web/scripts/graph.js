"use strict";
const graph = $("graph"), A = $("a"), B = $("b");
const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const pageNames = {routes:"Route finder",plan:"Cabling plan",traffic:"Packet simulation",
  trees:"Tree explorer",analysis:"Network analysis",edit:"Edit network"};
let devices = "", links = [], coords = {}, names = {}, project = "Campus network";
let page = "routes", method = 2, useCost = false, failed = "", scene = {};
const byId = i => i < 0 ? "" : chr(i+65);
const esc = s => String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");
const displayName = c => names[c] ? c+" · "+names[c] : c;
const edgeKey = (a,b) => a<b ? a+b : b+a;
const link = (a,b) => links.find(e => edgeKey(e[0],e[1]) === edgeKey(a,b));
const stepsOf = path => [...path.slice(1)].map((b,i) => link(path[i],b));
const sum = (rows,i) => rows.reduce((total,e) => total + e[i],0);
const pressed = (id,on) => $(id).setAttribute("aria-pressed",String(on));
const number = x => x.toLocaleString("en-US");
const mint="#63edc6", gold="#ffd285", blue="#87b9ff", rose="#ff8698";
const layouts = {
  ABCDE: [[.06,.5],[.5,.02],[.29,.94],[.71,.94],[.94,.5]],
  ABCDEFG: [[.04,.48],[.33,.01],[.36,.49],[.31,.98],[.68,.03],[.67,.95],[.96,.47]],
  ABCDEF: [[.04,.46],[.26,.04],[.31,.95],[.67,.49],[.94,.03],[.94,.94]]
};
function resetLayout() {
  coords = {};
  [...devices].forEach((c,i) => {
    const t = i*2*Math.PI/devices.length - Math.PI/2;
    const r = devices.length===1 ? 0 : .47;
    coords[c] = layouts[devices]?.[i].slice() || [.5+r*Math.cos(t),.5+r*Math.sin(t)];
  });
}
function bounds() {
  const w=graph.clientWidth, h=graph.clientHeight;
  const r=Math.min(w<480?15:w<730?21:25,Math.max(10,Math.min(w,h)*1.1/Math.max(devices.length,1)));
  const x=w<480?24:52, y=r+9;
  const box={w,h,r,x,y,dx:w-2*x,dy:h-2*y-(w>=480 && devices.length<12?18:0)};
  return box;
}
function draw() {
  if (!graph.clientWidth) return;
  const isTree=page==="trees";
  graph.style.minWidth=graph.style.minHeight="";
  $("labels").hidden=$("fit").hidden=$("list").hidden=isTree;
  $("count").innerHTML=isTree ? `<b>${scene.size||0}</b> nodes` :
    `<span><b>${devices.length}</b> devices</span><em> &nbsp;·&nbsp; </em><span><b>${links.length}</b> links</span>`;
  pressed("latency",!useCost);
  pressed("costs",useCost);
  if (isTree) return drawTree();
  const {w,h,r,x,y,dx,dy}=bounds();
  const pos = id => [x+coords[id][0]*dx,y+coords[id][1]*dy];
  const lit = new Set((scene.edges||[]).map(([a,b])=>edgeKey(a,b)));
  let lines="",selected="",labels="",nodes="";
  const weight=useCost?3:2;
  const positions=[...devices].map(pos);
  const labelBoxes=[];
  for (const e of links) {
    const [a,b]=e, key=edgeKey(a,b), [x1,y1]=pos(a),[x2,y2]=pos(b);
    const on=lit.has(key), down=key===failed, critical=scene.critical&&on;
    const color=down||critical?rose:on?mint:"#576d8c";
    const segment=`x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"`;
    const body=`<g class="edge" data-edge="${a+b}"><title>${a} – ${b} · ${e[2]} ms · Cost ${e[3]}</title>
      <line ${segment} stroke="transparent" stroke-width="14"/>
      ${on?`<line ${segment} stroke="${color}" stroke-opacity=".1" stroke-width="10"/>`:""}
      <line ${segment} stroke="${color}" stroke-width="${on?3.4:down?2.4:1.8}" ${down?'stroke-dasharray="6 6"':""}/></g>`;
    if(on||down) selected+=body; else lines+=body;
    if ((!on && !down && links.length>35) || (page==="traffic" && on && scene.flights?.length)) continue;
    const value=down?"×":critical?"!":e[weight]+(!useCost && w>620 && e[weight]<1000?" ms":"");
    const width=value.length*7+14;
    for (const ratio of [.5,.37,.63,.26,.74]) {
      const u=x1+(x2-x1)*ratio,v=y1+(y2-y1)*ratio;
      if (positions.some(([p,q])=>Math.abs(p-u)<r+width*.42 && Math.abs(q-v)<r+10) ||
          labelBoxes.some(([p,q,bw])=>Math.abs(p-u)<(bw+width)/2+2 && Math.abs(q-v)<24)) continue;
      labelBoxes.push([u,v,width]);
      labels+=`<g class="edge" data-edge="${a+b}" transform="translate(${u} ${v})">
        <rect x="${-width/2}" y="-11" width="${width}" height="22" rx="6"
          fill="${on?"#153534":"#131f32"}" stroke="${on||down?color:"#394c67"}"/>
        <text fill="${on||down?color:"#c1cee1"}" font-size="12">${value}</text></g>`;
      break;
    }
  }
  for(const c of devices) {
    const [u,v]=pos(c);
    const active=scene.current===c||scene.cuts?.includes(c), pending=scene.pending?.includes(c);
    const on=scene.mark?.includes(c), visited=scene.seen?.includes(c);
    const border=active?gold:pending?blue:on?mint:visited?blue:"#859cbd";
    const fill=active?gold:on?mint:visited?"#20416a":"#233450";
    const name=names[c] && w>=480 && devices.length<12 ? names[c] : "";
    const text=name.length>13?name.slice(0,12)+"…":name;
    nodes+=`<g class="device" transform="translate(${u} ${v})" data-id="${c}">
      <title>${esc(displayName(c))}</title>
      <circle r="${r+6}" fill="${border}" opacity="${on ? .14 : .08}"/>
      <circle class="core" r="${r}" fill="${fill}" stroke="${border}" stroke-width="2" ${pending?'stroke-dasharray="4 3"':""}/>
      <text font-size="${Math.min(19,r*.88)}" font-weight="700" fill="${on||active?"#0b302b":"#eff6ff"}">${c}</text>
      ${text?`<text y="${r+17}" x="${Math.max(-u+46,Math.min(w-u-46,0))}" font-size="12" font-weight="500" fill="#d5dfef" stroke="#131e30" stroke-width="5" paint-order="stroke">${esc(text)}</text>`:""}
    </g>`;
  }
  let packets="";
  for(const [a,b,t] of scene.flights||[]) {
    const [u,v]=pos(a),[p,q]=pos(b);
    packets+=`<circle cx="${u+(p-u)*t}" cy="${v+(q-v)*t}" r="6.5" fill="${gold}" stroke="#161e29" stroke-width="2"/>`;
  }
  graph.innerHTML=devices ? lines+selected+labels+nodes+packets :
    '<text x="50%" y="50%" fill="#bac9df">Add devices in Edit network</text>';
  const keys=[[mint,page==="plan"?"Selected links":page==="routes"&&method===1?"DFS tree":"Highlighted"]];
  if(scene.current) keys.push([gold,"Current"],[blue,method===1?"Visited":"Frontier / visited"]);
  if(failed) keys.push([rose,"Outage"]);
  if(page==="traffic") keys.push([gold,"Packet"]);
  keys.push(["#8098bb",useCost?"Link cost":"Latency (ms)"]);
  legend(scene.critical?[[rose,"Bridge"],[gold,"Critical device"],["#8098bb",useCost?"Link cost":"Latency (ms)"]]:keys);
}
function legend(keys) {
  $("legend").innerHTML=keys.map(([color,name])=>`<span><b style="--key:${color}"></b>${name}</span>`).join("");
}
let drag=null;
graph.onpointerdown=e=>{
  if(page==="trees"||e.button!==0) return;
  const hit=e.target.closest("[data-id],[data-edge]");
  if(!hit) return;
  drag={...hit.dataset,x:e.clientX,y:e.clientY,moved:false};
  graph.setPointerCapture(e.pointerId);
};
graph.onpointermove=e=>{
  if(!drag?.id || Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<4) return;
  drag.moved=true;
  const box=graph.getBoundingClientRect(),{x,y,dx,dy}=bounds();
  const clamp=v=>Math.max(0,Math.min(1,v));
  coords[drag.id]=[clamp((e.clientX-box.left-x)/dx),clamp((e.clientY-box.top-y)/dy)];
  draw();
};
graph.onpointerup=()=>{
  const hit=drag;
  drag=null;
  if(!hit||hit.moved) return;
  if(hit.edge) {
    A.value=hit.edge[0]; B.value=hit.edge[1];
    openPage("edit");
  } else if(page==="edit") {
    $("device").value=hit.id; deviceFields();
  } else if(page==="routes"||page==="traffic") {
    if(page==="routes" && method===1) A.value=hit.id;
    else B.value=hit.id;
    refresh();
  }
};
graph.onpointercancel=graph.onlostpointercapture=()=>drag=null;
new ResizeObserver(draw).observe($("drawing"));
$("fit").onclick=()=>{resetLayout(); draw()};
$("latency").onclick=()=>{useCost=false;draw()};
$("costs").onclick=()=>{useCost=true;draw()};
