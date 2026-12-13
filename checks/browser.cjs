"use strict";
// Optional end-to-end checks. Requires Playwright and a Chromium browser.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const fs = require("node:fs/promises");
const url = pathToFileURL(path.resolve(process.argv[2] || "index.html")).href;

async function exercise(browser,width) {
  const page = await browser.newPage({ viewport:{width,height:820}, offline:true });
  const errors = [];
  page.on("pageerror",e => errors.push(e.message));
  page.on("request",r=>{ if (/^https?:/.test(r.url())) errors.push(r.url()); });
  page.setDefaultTimeout(10000);
  const el = selector=>page.locator(selector);
  const act = (action,filter="")=>el(`[data-action="${action}"]${filter}:visible`).first().click();
  const field = (selector,value)=>el(selector).fill(value);
  const text = selector=>el(selector).first().innerText();
  const openLibrary = async()=>{ if (width<=850) await act("library"); };
  const dismissLibrary = async()=>{ if(width<=850) await act("home",".mobile"); };
  const download = async action => {
    const event = page.waitForEvent("download");
    await act(action);
    const file = await event;
    return fs.readFile(await file.path());
  };
  const checkWidth = async () => assert.equal(await page.evaluate(() =>
    document.documentElement.scrollWidth <= innerWidth), true, "viewport overflow");
  try {
    await page.goto(url);
    await checkWidth();
    await act("hide",'[data-col="1"]');
    assert.equal(await el(".peek").count(),12);
    await act("reveal");
    assert.equal(await text(".peek.open"),"Tokyo");
    await act("unhide");
    assert.equal(await el(".peek").count(),0);
    await openLibrary();
    await field("#search","html");
    assert.equal(await el("#deckList button").count(),1);
    await act("select");
    assert.equal(await text("td:nth-child(2)"),"<h1>");
    console.log(width,"switch, filter, hide and reveal passed");
    await act("new");
    await field("#title","My quiz");
    await field("#paste","Term,Definition\none,");
    await act("create");
    assert.match(await text("#error"),/empty/);
    await field("#paste","Term\tDefinition\none\t1\ntwo\t2");
    await act("create");
    assert.equal(await text("h1"),"My quiz");
    await act("setup");
    await act("swap");
    assert.equal(await el("#from").inputValue(),"1");
    await el(".modes label").last().click();
    await act("begin");
    const first = await text("h1");
    const lookup = {"1":"one","2":"two"};
    await field("#answer","mistake");
    await page.keyboard.press("Enter");
    assert.match(await text("#feedback"),/Review/);
    await page.keyboard.press("Enter");
    await field("#answer",lookup[await text("h1")].toUpperCase());
    await act("answer");
    await act("next");
    assert.equal(await text("h1"),"1 / 2");
    await act("retry");
    assert.equal(await text("h1"),first);
    await field("#answer",lookup[first]);
    await act("answer");
    await act("next");
    assert.equal(await text("h1"),"1 / 1");
    await act("home",".secondary");
    await page.reload();
    assert.equal(await text("h1"),"My quiz");
    await openLibrary();
    await act("history");
    assert.equal(await el(".entry").count(),2);
    await act("close");
    await dismissLibrary();
    await act("setup");
    assert.equal(await el("#missLabel").isVisible(),false);
    await el(".modes label").first().click();
    await act("begin");
    for(let i=0;i<2;i++){
      const cue = await text("h1");
      const choices = await el(".choice span").allTextContents();
      assert.equal(choices.length,2);
      await page.keyboard.press(String(choices.indexOf(lookup[cue])+1));
      await act("next");
    }
    assert.equal(await text("h1"),"2 / 2");
    await act("home",".secondary");
    console.log(width,"typed, missed, retry, history, multiple choice passed");
    await act("edit");
    await field("#title","Renamed");
    await act("addrow");
    await field('[data-row="2"][data-col="0"]',"three");
    await field('[data-row="2"][data-col="1"]',"3");
    await act("save");
    assert.equal(await el("#table tbody tr").count(),3);
    await act("more");
    assert.match((await download("csv")).toString(),/"three","3"/);
    await openLibrary();
    await act("backup");
    const copy = await download("download");
    await act("close");
    await dismissLibrary();
    await act("more");
    await act("delete");
    await act("confirm");
    assert.notEqual(await text("h1"),"Renamed");
    await openLibrary();
    await act("backup");
    await el("#restore").setInputFiles({name:"my.json",mimeType:"application/json",buffer:copy});
    await act("confirm");
    assert.equal(await text("h1"),"Renamed");
    await act("new");
    await el("#file").setInputFiles({name:"sample.csv",mimeType:"text/csv",buffer:Buffer.from("X,Y\nA,B")});
    await page.waitForFunction(()=>document.querySelector("#paste").value.length>0);
    await act("create");
    assert.equal(await text("h1"),"sample");
    await act("setup");
    await act("begin");
    assert.equal(await el("#answer").isVisible(),true);
    await act("skip");
    await act("next");
    await act("home",".secondary");
    await act("setup");
    await el("#missOnly").check();
    await act("begin");
    await field("#answer","B");
    await act("answer");
    await act("next");
    assert.equal(await text("h1"),"1 / 1");
    await checkWidth();
    assert.deepEqual(errors,[]);
    console.log(width,"edit, export, delete, restore, file import, fallback and review passed");
  } catch (e) {
    console.error(errors,await text("body").catch(()=>""));
    throw e;
  } finally { await page.close(); }
}

(async()=>{
  const browser = await chromium.launch({headless:true,channel:process.env.BROWSER_CHANNEL || undefined});
  try { for (const width of [390,1366]) await exercise(browser,width); }
  finally { await browser.close(); }
})().catch(e=>{ console.error(e); process.exitCode = 1; });
