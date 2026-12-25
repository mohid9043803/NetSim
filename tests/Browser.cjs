// Set CHROME_PATH and install playwright-core to run these offline browser checks.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const {pathToFileURL} = require("node:url");
const {chromium} = require("playwright-core");
const output = process.env.NETSIM_SHOTS;
async function run(){
  const browser = await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true});
  const errors=[];
  try {
    const p = await browser.newPage({viewport:{width:1440,height:900}});
    p.setDefaultTimeout(4000);
    p.on("pageerror",e=>{errors.push(e.message);console.error(e.message,e.stack)});
    p.on("console",msg=>{if(msg.type()==="error")console.error(msg.text())});
    const shot=async name=>{if(output) await p.screenshot({path:path.join(output,name+".png"),fullPage:true})};
    const click=id=>p.locator("#"+id).click();
    const tab=id=>p.locator('[data-page="'+id+'"]').click();
    const text=id=>p.locator("#"+id).innerText();
    const option=(id,value)=>p.locator("#"+id).selectOption(value);
    const fill=(id,value)=>p.locator("#"+id).fill(String(value));
    const row=()=>p.locator("#result .chip").allTextContents().then(a=>a.join(""));
    const sample=async id=>{await click("examples");await click(id)};
    const importFile=async obj=>p.setInputFiles("#file",{name:"network.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(obj))});
    for(const entry of ["web/index.html","index.html"]){
      await p.goto(pathToFileURL(path.resolve(entry)).href);
      await shot(entry.startsWith("web")?"campus":"offline");
      assert.equal(errors.length,0);
      assert.equal(await row(),"ACEG");
      assert.match(await text("metrics"),/9 ms/);
    }
    for (const [width,height] of [[1366,768],[960,800],[390,844],[320,640]]) {
      await p.setViewportSize({width,height});
      await p.waitForTimeout(100);
      await shot("layout"+width);
      assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    }
    await p.setViewportSize({width:1366,height:840});
    await option("outage","CE");
    // A-C-F-G and A-D-F-G both take 13 ms with the C-E link down.
    assert(["ACFG","ADFG"].includes(await row()));
    assert.match(await text("impact"),/9 ms.*13 ms/);
    await shot("outage");
    await option("outage","");
    await click("prev");
    await click("prev");
    assert.match(await text("detail"),/Min-heap/);
    await shot("step");
    await click("run"); await click("run");
    await sample("branch");await option("outage","CD");
    assert.match(await text("result"),/No route/);
    await tab("plan");await click("scan");
    assert.match(await text("result"),/C–D|D–C/);
    assert.match(await text("detail"),/Sales.*Regional hub/);
    await shot("critical");
    await tab("edit");
    await option("a","B");await option("b","E");
    await fill("cost",4);await fill("ms",6);await click("addLink");
    await tab("plan");await click("scan");
    assert.equal(await text("result"),"No bridge links");
    assert.equal(await text("detail"),"No critical devices.");
    await tab("routes");await option("a","A");await option("b","F");await option("outage","CD");
    assert.equal(await row(),"ABEF");
    await sample("demo");
    assert.equal(await row(),"ACBDE");
    for(const [type,expected] of [[0,"ABE"],[1,"ACDEB"],[3,"ABDE"],[2,"ACBDE"]]){
      await p.locator('[data-type="'+type+'"]').click();
      assert.equal(await row(),expected);
    }
    await tab("plan");
    for(const mode of ["prim","kruskal"]){
      await click(mode);assert.match(await text("budget"),/75.0%/);
      await click("bill");assert.equal(await p.locator("#table tbody tr").count(),4);
      await click("dismiss");
    }
    await shot("plan");
    await tab("traffic");
    assert.match(await text("trafficStats"),/Dropped\s*4/);
    await click("prev");await shot("packets");
    await fill("capacity",12);
    assert.match(await text("trafficStats"),/Delivered\s*12/);
    await fill("capacity",0);
    assert.match(await text("result"),/whole numbers/);
    await fill("capacity",3);
    await tab("trees");
    for(let i=0;i<3;i++){
      await option("kind",{index:i});
      assert.equal(await p.locator("#graph g").count(),5);
      await shot("tree"+i);
    }
    await fill("order","ABCDEA");
    assert.match(await text("result"),/once/);
    await click("sortKeys");await click("prev");
    await tab("analysis");
    for(const id of ["merge","quick","adj","hash"]){
      await click(id);assert(await p.locator("dialog").isVisible());await click("dismiss");
    }
    await fill("k",3);await click("selectK");
    assert.match(await text("metrics"),/2 ms/);
    await click("bench");await p.locator("#modal").waitFor();
    console.log("Classic demo benchmark",await text("table"));
    await shot("benchmark"); await click("dismiss");
    await tab("edit");
    await option("a","A");await option("b","B");
    await fill("ms",17);await click("addLink");
    await click("undo");assert.equal(await p.inputValue("#ms"),"4");
    await click("redo");assert.equal(await p.inputValue("#ms"),"17");
    await click("cut");await click("undo");
    await option("device","L");await fill("location","Science & IT");await click("addNode");
    assert.match(await text("count"),/6 devices/);
    await shot("editor");
    const saved=p.waitForEvent("download");
    await click("save");
    const data=JSON.parse(fs.readFileSync(await (await saved).path(),"utf8"));
    assert.equal(data.names.L,"Science & IT");
    assert.equal(Object.keys(data.coords).length,6);
    await click("clear"); assert.match(await text("count"),/0 devices/);
    await importFile(data); await p.waitForFunction(()=>document.querySelector("#count").textContent.includes("6 devices"));
    await importFile({devices:"AAA",links:[]});
    await p.locator("#notice").filter({hasText:"Invalid file"}).waitFor();
    assert.match(await text("count"),/6 devices/);
    await tab("plan"); assert.match(await text("title"),/forest/i);
    await importFile({devices:"ABC",links:[["A","B",0,0],["B","C",0,0]]});
    await p.waitForFunction(()=>document.querySelector("#count").textContent.includes("3 devices"));
    await tab("traffic");assert.match(await text("detail"),/Route 0 ms/);
    const devices="ABCDEFGHIJKLMNOPQRSTUVWXYZ",links=[];
    for(let i=0;i<26;++i)
      for(let j=0;j<i;++j) links.push([devices[i],devices[j],1,1]);
    await importFile({devices,links});
    await p.waitForFunction(()=>document.querySelector("#count").textContent.includes("325 links"));
    await tab("trees");await option("kind",{index:0});
    assert.match(await text("treeStats"),/height\s*26/i);
    await tab("analysis");await fill("k",325);await click("selectK");
    assert.match(await text("metrics"),/1 ms/);
    await click("quick");assert.equal(await p.locator("#table tbody tr").count(),325);
    await click("dismiss");
    await sample("campus");await tab("analysis");await click("bench");
    await p.locator("#modal").waitFor();
    console.log("Campus benchmark",await text("table"));
    if(output) fs.writeFileSync(path.join(output,"timings.json"),JSON.stringify(
      await p.locator("#table tbody tr").evaluateAll(rows=>rows.map(row=>[...row.cells].map(cell=>cell.innerText)))));
    await click("dismiss");
    assert.deepEqual(errors,[]);
    console.log("Both entry points and all six workspaces passed.");
  } finally {await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
