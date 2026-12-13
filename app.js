"use strict";
const F = Foldwise;
const $ = selector => document.querySelector(selector);
const app = $("#app"), modal = $("#modal");
const esc = value => String(value).replace(/[&<>"']/g, c => ({"&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"}[c]));
const btn = (action, label, cls = "", attrs = "") =>
  `<button type="button" data-action="${action}" class="${cls}" ${attrs}>${label}</button>`;
const tool = (action, symbol, label, attrs = "") =>
  btn(action, icon(symbol), "tool", `title="${esc(label)}" aria-label="${esc(label)}" ${attrs}`);
const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
const keyName = "foldwise-library-v1";

function samples() {
  const create = (theme, title, text) => ({ id:theme, theme, title, ...F.parse(text), history:[], misses:{} });
  return { version:1, selected:"world", decks: [
    create("world", "World capitals", `Country,Capital,Continent
Japan,Tokyo,Asia
Brazil,Brasília,South America
France,Paris,Europe
Egypt,Cairo,Africa
Canada,Ottawa,North America
Australia,Canberra,Oceania
India,New Delhi,Asia
Argentina,Buenos Aires,South America
Italy,Rome,Europe
Kenya,Nairobi,Africa
Portugal,Lisbon,Europe
South Korea,Seoul,Asia`),
    create("language", "Spanish verbs", `Spanish,English
hablar,to speak
comer,to eat
vivir,to live
aprender,to learn
correr,to run
viajar,to travel
escribir,to write
leer,to read
dormir,to sleep
beber,to drink`),
    create("science", "Chemical elements", `Element,Symbol,Atomic number
Hydrogen,H,1
Helium,He,2
Lithium,Li,3
Beryllium,Be,4
Boron,B,5
Carbon,C,6
Nitrogen,N,7
Oxygen,O,8
Fluorine,F,9
Neon,Ne,10
Sodium,Na,11
Magnesium,Mg,12
Aluminium,Al,13
Silicon,Si,14
Phosphorus,P,15
Sulfur,S,16`),
    create("code", "HTML basics", `Tag,Purpose
<h1>,Top-level heading
<p>,Paragraph
<a>,Anchor
<img>,Image
<ul>,Unordered list
<ol>,Ordered list
<li>,List item
<nav>,Navigation section`),
    englishDeck(), malayalamDeck()
  ]};
}
let storageBlocked = false;
function load() {
  try {
    const saved = localStorage.getItem(keyName);
    if (saved !== null) return F.restore(saved);
  } catch {
    storageBlocked = true;
    warn();
  }
  return samples();
}
function warn() {
  $("#warning").textContent = "Changes are in memory only. Download a backup before closing this tab.";
}
let state = load();
const selected = () => state.decks.find(d => d.id === state.selected);
let hidden = new Set(), revealed = new Set(), game = null, draft = null, pending = null;
let timer, search = "", sourceRevision = 0;
function save() {
  if (storageBlocked) return;
  try {
    localStorage.setItem(keyName, JSON.stringify(state));
    $("#warning").textContent = "";
  } catch { warn(); }
}
function notify(message) {
  $("#toast").textContent = message;
  clearTimeout(timer);
  timer = setTimeout(() => $("#toast").textContent = "", 3000);
}
function download(filename, text, type) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([text], { type }));
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}
function show(title, body, wide = false) {
  modal.className = wide ? "wide" : "";
  modal.innerHTML = `<div class="modalhead"><h2 id="dialogTitle">${title}</h2>${tool("close","x","Close")}</div>
    ${body}<p class="error" id="error" role="alert"></p>`;
  if (!modal.open) modal.showModal();
  const first = modal.querySelector("[autofocus]") || modal.querySelector("button");
  first?.focus();
}
function error(message) {
  if (modal.open) $("#error").textContent = message;
  else notify(message);
}
function confirmChange(title, message, label, action, danger = false) {
  pending = action;
  show(title, `<p>${message}</p><div class="end">${btn("close","Cancel","secondary")}
    ${btn("confirm",label,danger ? "danger" : "primary")}</div>`);
}
function selectDeck(id) {
  state.selected = id;
  hidden.clear(); revealed.clear(); search = "";
  save(); home();
}
function libraryList() {
  const list = state.decks.filter(d => F.key(d.title).includes(F.key(search)));
  $("#deckList").innerHTML = list.map(d =>
    btn("select",`<span class="tile ${d.theme}">${icon(d.theme,21)}</span>
    <span class="decktitle"><strong>${esc(d.title)}</strong><small>${plural(d.rows.length,"row")}</small></span>`,
    "deck",`data-id="${d.id}" aria-pressed="${d.id === state.selected}"`)
  ).join("") || `<small class="nohits">${search ? "No matching decks" : "Create a deck to start"}</small>`;
}
function home() {
  clearInterval(clock);
  game = null;
  const d = selected();
  $("#actions").innerHTML = themeControl() + btn("help",icon("help",19)+"<span>How it works</span>","plain help",'aria-label="How it works"') +
    btn("new",icon("plus",19)+"New deck","primary");
  app.className = "wrap layout";
  app.innerHTML = `<aside id="library">
    ${btn("home",icon("back")+"Back","plain mobile")}
    <div class="between"><h2>My decks</h2><span class="count">${state.decks.length}</span></div>
    <label class="search">${icon("search")}<input id="search" type="search" autocomplete="off" placeholder="Search decks" aria-label="Search decks" value="${esc(search)}"></label>
    <div id="deckList"></div>
    <div class="libraryfoot">${btn("browse",icon("cards",19)+"Sample decks","plain")}
    ${btn("history",icon("history",19)+"Quiz history","plain")}
    ${btn("backup",icon("download",19)+"Backup & restore","plain")}</div>
    <small class="device">${icon("laptop",17)} Works offline</small></aside>
    <section class="workspace">
      ${btn("library",icon("cards")+"My decks"+icon("down",15),"secondary mobile")}
      ${d ? `<section class="hero ${d.theme}">${cover(d.theme)}
        <div class="heroCopy"><h1>${esc(d.title)}</h1>
          <p class="meta">${icon("table",17)}${plural(d.rows.length,"row")}<i></i>${plural(d.headers.length,"column")}</p>
          <div class="buttons">${btn("setup",icon("play",16)+"Start quiz","primary")}
          ${btn("cards",icon("cards",18)+"Flashcards","secondary")}</div>
        </div></section>
       ${progressStrip(d)}
      <div class="tableHead"><h2>Study table</h2>
      <label class="search rowFind">${icon("search",17)}<input type="search" id="rowSearch" aria-label="Search visible columns" placeholder="Search rows" autocomplete="off"></label>
      <div class="tools">${btn("unhide",icon("eye",17)+"Show all","plain",'id="unhide" hidden')}
      ${btn("edit",icon("edit",17)+"Edit","plain")}
      ${btn("more",icon("more",21),"secondary square",'aria-label="Deck options" title="Deck options"')}</div></div>
      <small id="found" role="status"></small><div id="table"></div>
      <div class="hint">${icon("eye",16)} Hide a column, then tap any hidden cell to reveal its answer.</div>`
      : `<div class="empty"><h1>Your library is empty</h1><p>Create a deck from a spreadsheet, or try a sample.</p>
        <div class="buttons">${btn("new","New deck","primary")}${btn("samples","Load samples","secondary")}</div></div>`}
    </section>`;
  libraryList();
  if (d) studyTable();
}
function studyTable() {
  const d = selected(), pos = $("#table").firstElementChild?.scrollLeft || 0;
  const notes = d.headers.length===3 && F.key(d.headers[2])==="explanation";
  $("#unhide").hidden = !hidden.size;
  $("#table").innerHTML = `<div class="scroll" role="region" aria-label="Study table" tabindex="0">
    <table style="min-width:${d.headers.length * 90 + 24}px"><thead><tr><th scope="col" class="idx">#</th>${d.headers.map((h,j) =>
      `<th scope="col" class="${notes ? (j===1?"shortText":"longText"):""}">${btn("hide",`<span>${esc(h)}</span>${icon(hidden.has(j) ? "hidden" : "eye",17)}`,
        hidden.has(j) ? "col hiddenCol" : "col",`data-col="${j}" aria-pressed="${hidden.has(j)}" aria-label="${hidden.has(j) ? "Show" : "Hide"} ${esc(h)}"`)}</th>`
    ).join("")}</tr></thead><tbody>${d.rows.map((row,i) =>
      `<tr><td class="idx">${i+1}</td>${row.map((v,j) =>
        `<td>${hidden.has(j) ? cell(d,i,j) : esc(v)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  $("#table").firstElementChild.scrollLeft = pos;
  filterTable();
}
function cell(d,i,j) {
  const id = i+"-"+j, visible = revealed.has(id);
  return btn("reveal",visible ? esc(d.rows[i][j]) : "••••••", visible ? "peek open" : "peek",
    `data-cell="${id}" aria-label="${visible ? esc(d.rows[i][j]) + ", hide" : "Reveal"} ${esc(d.headers[j])}, row ${i+1}"`);
}
function showHistory() {
  const history = state.decks.flatMap(d => d.history.map(r => ({ ...r, deck:d }))).sort((a,b) => b.when-a.when);
  show("Quiz history", history.map(r => `<div class="between entry"><div><strong>${esc(r.deck.title)}${r.exam?" · Exam":""}</strong>
    <small>${esc(r.deck.headers[r.from])} → ${esc(r.deck.headers[r.to])} · ${new Date(r.when).toLocaleDateString()}</small></div>
    <b>${r.score}/${r.total}</b></div>`).join("") || "<p>Finish a quiz to see your scores here.</p>");
}
function backup() {
  show("Backup &amp; restore",`<p>Decks and quiz history stay in this browser. Save a copy to move them to another device or browser.</p>
    ${btn("download",icon("download")+"Download backup","primary full")}
    <label class="field">Restore from a Foldwise backup<input id="restore" type="file" accept=".json,application/json"></label>
    <small>You’ll be asked before your current decks are replaced.</small>`);
}


function titleInput(value = "") {
  return `<label class="field">Deck name<input id="title" maxlength="70" placeholder="e.g. Biology terms" value="${esc(value)}" autofocus></label>`;
}
function createDeck() {
  show("New deck", `${titleInput()}<label class="field">Input format<select id="format"><option value="table">Spreadsheet / CSV</option><option value="notes">Question :: Answer :: Explanation</option></select></label>
    <small id="formatHelp"></small><div class="between field"><label for="paste">Paste your data</label>
    ${btn("file",icon("upload",16)+"Import file","plain accent")}<input id="file" type="file" accept=".csv,.tsv,.txt" hidden></div>
    <textarea id="paste" rows="6" aria-label="Paste your data" placeholder="Term,Meaning&#10;Noun,A naming word&#10;Verb,An action or state"></textarea>
    <label class="tick"><input id="header" type="checkbox" checked>First row contains headings</label>
    <small id="preview" aria-live="polite"></small>
    <div class="end spread">${btn("manual","Enter manually","plain accent")}${btn("create","Create deck","primary")}</div>`);
  setFormat();
}
function parseDraft() { return $("#format").value === "notes" ? F.parseNotes($("#paste").value) : F.parse($("#paste").value, $("#header").checked); }
function preview() {
  $("#error").textContent = "";
  const label = $("#preview");
  label.textContent = "";
  if (!$("#paste").value.trim()) return;
  try {
    const data = parseDraft();
    label.textContent = plural(data.rows.length,"row")+" · "+data.headers.join(" / ");
  } catch (e) { label.textContent = e.message; }
}
function fresh(title, data) {
  const id = Array.from(crypto.getRandomValues(new Uint32Array(4)), n => n.toString(16)).join("-");
  return { id, title, theme:"notes", ...data, misses:{}, history:[] };
}
function commitDeck(d) {
  if (!d.title) throw new Error("Enter a name for your deck.");
  const i = state.decks.findIndex(old => old.id === d.id);
  if (i < 0) state.decks.unshift(d);
  else state.decks[i] = d;
  modal.close(); selectDeck(d.id);
  notify(i < 0 ? "Deck created" : "Deck saved");
}
function edit(d) {
  draft = structuredClone(d);
  show(state.decks.some(old => old.id === d.id) ? "Edit deck" : "New deck", `${titleInput(d.title)}
    <div class="between field"><span>Table</span>${btn("addcol",icon("plus",16)+"Add column","plain accent")}</div>
    <div class="scroll editGrid" id="grid"></div>
    ${btn("addrow",icon("plus",16)+"Add row","plain accent addrow")}
    ${d.history.length ? "<small>Changing table contents clears this deck’s scores and missed questions. Renaming it keeps them.</small>" : ""}
    <div class="end">${btn("close","Cancel","secondary")}${btn("save","Save deck","primary")}</div>`,true);
  grid();
}
function grid() {
  const {headers,rows} = draft;
  $("#grid").innerHTML = `<table><thead><tr><th class="idx">#</th>${headers.map((h,j) =>
    `<th><div class="between"><input value="${esc(h)}" data-head="${j}" maxlength="50" aria-label="Column ${j+1}" placeholder="Heading">
      ${headers.length > 2 ? tool("delcol","x","Remove column "+(j+1),`data-col="${j}"`) : ""}</div></th>`
  ).join("")}<th></th></tr></thead><tbody>${rows.map((r,i) =>
    `<tr><td class="idx">${i+1}</td>${r.map((v,j) =>
      `<td><textarea rows="1" maxlength="500" data-row="${i}" data-col="${j}" aria-label="Row ${i+1}, column ${j+1}">${esc(v)}</textarea></td>`
    ).join("")}<td>${rows.length > 1 ? tool("delrow","trash","Remove row "+(i+1),`data-row="${i}"`) : ""}</td></tr>`).join("")}</tbody></table>`;
}
function saveEdits() {
  const data = F.validate(draft.headers,draft.rows);
  const old = state.decks.find(d => d.id === draft.id);
  const changed = old && (JSON.stringify(old.headers) !== JSON.stringify(data.headers) ||
    JSON.stringify(old.rows) !== JSON.stringify(data.rows));
  commitDeck({...draft,...data,title:$("#title").value.trim(),...(changed ? { history:[],misses:{} } : {})});
}
async function readFile(input) {
  const file = input.files[0];
  if (!file) return;
  const revision = ++sourceRevision;
  if (file.size > (input.id === "file" ? 8000000 : 20000000)) throw new Error("This file is too large.");
  const text = new TextDecoder("utf-8",{fatal:true}).decode(await file.arrayBuffer());
  if (!modal.open || !input.isConnected || revision !== sourceRevision) return;
  if (input.id === "file") {
    $("#paste").value = text;
    if (!$("#title").value) $("#title").value = file.name.replace(/\.[^.]+$/,"").slice(0,70);
    $("#format").value = /\.txt$/i.test(file.name) && text.trim().split(/\r?\n/)[0].includes("::") ? "notes" : "table";
    setFormat();
  } else {
    let data;
    try { data = F.restore(text); }
    catch { throw new Error("This file isn’t a valid Foldwise backup."); }
    confirmChange("Replace your library?",`This will replace ${plural(state.decks.length,"deck")} and all current scores with ${plural(data.decks.length,"deck")} from the backup.`,"Restore",() => {
      state = data; selectDeck(data.selected); notify("Backup restored");
    },true);
  }
}


function question() {
  const d = selected(), {from,to,mode,qs,results} = game;
  const i = results.length, q = qs[i];
  game.answered = false;
  game.choices = mode === "choice" ? studyOptions(q,d,from,to) : [];
  game.typing = game.choices.length < 2;
  app.innerHTML = `<div class="quiz">
    <div class="between"><span class="quiztitle">${icon(d.theme,20)} ${esc(d.title)}${game.repeat?" · Round "+game.pass:""}</span>
    <strong>${i+1} / ${qs.length}</strong></div>
    <progress value="${i}" max="${qs.length}" aria-label="Answered"></progress>
    <section class="paper"><div class="prompt ${d.theme}"><small>${esc(d.headers[from])}</small>
    <h1 dir="auto">${esc(q.cue)}</h1></div>
    <div class="answers"><h3>${esc(d.headers[to])}${q.answers.length > 1 ? " · any matching answer" : ""}</h3>
    ${game.typing ? `<input id="answer" aria-label="Your answer" autocomplete="off" spellcheck="false" dir="auto" maxlength="500" placeholder="Type your answer">` :
      `<div class="choices">${game.choices.map((answer,j) =>
        btn("choice",`<kbd>${j+1}</kbd><span dir="auto">${esc(answer)}</span>`,"choice",`data-n="${j}"`)).join("")}</div>`}
    <div id="feedback" role="status"></div>
    <div class="between nextRow">${btn("skip","I don’t know","plain")}${game.typing ? btn("answer","Check answer","primary") : '<small>Choose an answer or press its number.</small>'}</div>
    </div></section></div>`;
  if (game.typing) $("#answer").focus();
  else app.focus();
}
function answer(value) {
  if (!game || game.answered || game.finished) return;
  if (value !== null && !value.trim()) { $("#answer").focus(); return; }
  const q = game.qs[game.results.length], correct = value !== null && F.accepts(q,value);
  game.answered = true;
  game.results.push({...q,correct,value});
  $("progress").value = game.results.length;
  if (game.typing) $("#answer").disabled = true;
  else document.querySelectorAll(".choice").forEach((el,j) => {
    el.disabled = true;
    const text = game.choices[j];
    if (F.accepts(q,text)) el.classList.add("right");
    else if (text === value) el.classList.add("wrong");
  });
  $("#feedback").innerHTML = `<div class="feedback ${correct ? "right" : "wrong"}">
    ${icon(correct ? "check" : "x",21)}<div><strong>${correct ? "Correct" : "Review this one"}</strong>
    ${!correct || q.answers.length > 1 ? `<p>${esc(q.answers.join(" · "))}</p>` : ""}${explanation(q)}</div></div>`;
  $(".nextRow").innerHTML = `<small>Press Enter to continue</small>${btn("next",
    (game.results.length === game.qs.length ? game.repeat && game.results.some(r=>!r.correct) ? "Repeat missed" : "See results" : "Next question")+icon("arrow"),"primary")}`;
  $('[data-action="next"]').focus();
}
function finish() {
  if (game.finished) return;
  clearInterval(clock);
  game.finished = true;
  const d = selected(), missed = game.results.filter(r => !r.correct);
  const index = state.decks.indexOf(d);
  state.decks[index] = F.record(d,game);
  save();
  if (game.repeat && missed.length) {
    return start(game.from,game.to,game.mode,F.shuffle(missed),{
      repeat:true,original:game.original,pass:game.pass+1,firstResults:game.firstResults||game.results
    });
  }
  const review = game.firstResults || game.results;
  const score = review.filter(r=>r.correct).length;
  $("#actions").innerHTML = btn("home",icon("back")+"Back to deck","secondary");
  app.innerHTML = `<section class="paper results"><div class="prompt ${d.theme}">
    <small>${game.exam?(game.expired?"Time’s up · Exam submitted":"Exam complete"):game.firstResults?"First round score":"Quiz complete"}</small><h1>${score} / ${review.length}</h1>
    <p>${missed.length ? plural(missed.length,"question")+" to review" : game.firstResults ? `All ${review.length} mastered in ${game.pass} rounds` : "Every answer correct!"}</p>
    <div class="buttons">${missed.length ? btn("retry",icon("retry")+"Retry missed","primary") : ""}
      ${btn("again","Practice again",missed.length ? "secondary" : "primary")}</div></div>
    <div class="answers"><h2>${game.firstResults?"First round review":"Answer review"}</h2>${[...review].sort((a,b) => Number(a.correct)-Number(b.correct)).map(r =>
      `<div class="entry resultRow"><span class="${r.correct ? "good" : "bad"}" aria-label="${r.correct ? "Correct" : "Incorrect"}">${icon(r.correct ? "check" : "x",20)}</span>
       <div><strong>${esc(r.cue)}</strong><div>${esc(r.answers.join(" · "))}</div>
       ${r.correct ? "" : `<small>${r.value === null ? "Skipped" : "Your answer was “"+esc(r.value)+"”"}</small>`}${explanation(r)}</div></div>`).join("")}
    </div></section>`;
  app.focus();
  window.scrollTo(0,0);
}
function leave() {
  if (game?.kind==="cards" && !game.finished) confirmChange("Leave flashcards?","You’ll lose your place in this set.","Exit cards",home,true);
  else if (game && !game.finished) confirmChange("Leave this quiz?","Only finished quizzes are saved. Your current round will be lost.","Exit quiz",home,true);
  else { home(); window.scrollTo(0,0); }
}


const actions = {
  home:leave, exit:leave, history:showHistory, backup, setup:()=>setup(), new:createDeck, save:saveEdits,
  cards:()=>setup("cards"), practice:()=>changeKind("practice"), exam:()=>changeKind("exam"),
  review:()=>setup("practice",true), theme:toggleTheme, browse:browseSamples,
  sample:b=>{
    const id=b.dataset.id;
    if (!state.decks.some(d=>d.id===id)) state.decks.push(samples().decks.find(d=>d.id===id));
    modal.close(); selectDeck(id);
  },
  flip:()=>card(true), later:()=>rateCard(true), learned:()=>rateCard(false),
  testCards:()=>start(game.from,game.to,"choice",F.shuffle(game.qs)),
  prev:()=>examQuestion(game.index-1), forward:()=>examQuestion(game.index+1),
  flag:flagQuestion, clearAnswer:()=>{if ($("#answer")) $("#answer").value=""; setResponse("");},
  summary:showSummary, jump:b=>{modal.close(); examQuestion(+b.dataset.i);}, submit:()=>submitExam(),
  close:() => modal.close(),
  confirm:() => { modal.close(); pending(); pending = null; },
  help:() => show("How it works",`<div class="guide">
    <h3>1. Start with a table</h3><p>Pick a sample or use New deck. Paste at least two columns from a spreadsheet, import a UTF-8 CSV or TSV file, or type your own rows.</p>
    <h3>2. Hide and recall</h3><p>Use the eye in a column heading to cover it. Click a covered cell to check one answer. Click again to hide it.</p>
    <h3>3. Quiz in either direction</h3><p>Choose the prompt and answer columns. Swap them to practice in reverse. Typed answers ignore case and extra spaces. Accents and punctuation count.</p>
    <h3>4. Revisit mistakes</h3><p>Choose Repeat missed questions until perfect for another pass at mistakes. Add an Explanation column to see your own notes after each answer.</p>
    <h3>5. Study or take an exam</h3><p>Flashcards let you review without scoring. In Exam, flag questions or change your answers before submitting. Check the time limit before starting.</p>
    <small>Data is stored locally in this browser when available. Use Backup &amp; restore before moving the app or clearing browser data.</small>
    ${$("#sourceZip") ? btn("source",icon("download")+"Download project source","plain accent addrow") : ""}</div>`),
  source:() => {
    const bytes = Uint8Array.from(atob($("#sourceZip").textContent), c => c.charCodeAt(0));
    download("Foldwise-1.1-source.zip",bytes,"application/zip");
  },
  library:() => { $("#library").classList.add("shown"); $("#search").focus(); },
  select:b => selectDeck(b.dataset.id),
  samples:() => { state = samples(); selectDeck(state.selected); },
  more:() => show("Deck options",`<div class="menu">
    ${btn("csv",icon("download")+"Export CSV","plain")}
    ${btn("duplicate",icon("cards")+"Duplicate deck","plain")}
    ${btn("delete",icon("trash")+"Delete deck","plain bad")}</div>`),
  duplicate:() => {
    const d = selected();
    commitDeck(fresh(d.title.slice(0,63)+" (copy)",{...F.validate(d.headers,d.rows),theme:d.theme}));
  },
  delete:() => confirmChange("Delete this deck?",`“${esc(selected().title)}” and its quiz history will be removed.`,"Delete deck",() => {
    state.decks = state.decks.filter(d => d.id !== state.selected);
    selectDeck(state.decks[0]?.id ?? null);
  },true),
  csv:() => {
    const file = selected().title.replace(/[^a-z0-9_-]+/gi,"-").slice(0,65);
    download("foldwise-"+file+".csv","\uFEFF"+F.toCSV(selected()),"text/csv;charset=utf-8");
    modal.close();
  },
  download:() => download("foldwise-backup.json",JSON.stringify(state),"application/json"),
  hide:b => {
    const j = +b.dataset.col;
    if (hidden.has(j)) hidden.delete(j);
    else hidden.add(j);
    revealed = new Set([...revealed].filter(id => !id.endsWith("-"+j)));
    studyTable();
    $(`[data-action="hide"][data-col="${j}"]`).focus({preventScroll:true});
  },
  unhide:() => { hidden.clear(); revealed.clear(); studyTable(); },
  reveal:b => {
    const id = b.dataset.cell, [i,j] = id.split("-").map(Number);
    if (revealed.has(id)) revealed.delete(id); else revealed.add(id);
    b.outerHTML = cell(selected(),i,j);
    $(`[data-cell="${id}"]`).focus({preventScroll:true});
  },
  file:() => $("#file").click(),
  edit:() => edit(selected()),
  manual:() => {
    const data = $("#paste").value.trim() ? parseDraft() : {headers:["Question","Answer"],rows:[["",""],["",""]]};
    edit(fresh($("#title").value.trim(), data));
  },
  create:() => commitDeck(fresh($("#title").value.trim(),parseDraft())),
  addrow:() => {
    if (draft.rows.length >= 1000) throw new Error("Use at most 1,000 rows.");
    draft.rows.push(draft.headers.map(() => "")); grid();
    $(`[data-row="${draft.rows.length-1}"]`).focus();
  },
  delrow:b => { draft.rows.splice(+b.dataset.row,1); grid(); },
  addcol:() => {
    if (draft.headers.length >= 8) throw new Error("Use at most 8 columns.");
    draft.headers.push(""); draft.rows.forEach(r => r.push("")); grid();
    $(`[data-head="${draft.headers.length-1}"]`).focus();
  },
  delcol:b => {
    draft.headers.splice(+b.dataset.col,1);
    draft.rows.forEach(row => row.splice(+b.dataset.col,1)); grid();
  },
  swap:() => {
    const a = $("#from"), b = $("#to");
    [a.value,b.value] = [b.value,a.value]; quizInfo();
  },
  begin:beginRound,
  choice:b => (game.exam ? setResponse : answer)(game.choices[+b.dataset.n]),
  answer:() => answer($("#answer").value),
  skip:() => answer(null),
  next:() => game.results.length === game.qs.length ? finish() : question(),
  again:() => start(game.from,game.to,game.mode,F.shuffle(game.original),{kind:game.kind==="cards"?"cards":"practice",repeat:game.repeat}),
  retry:() => start(game.from,game.to,game.mode,F.shuffle(game.results.filter(r => !r.correct)))
};

modal.addEventListener("close", () => {
  if (!modal.open) {
    modal.replaceChildren();
    draft = null;
    pending = null;
  }
});
document.addEventListener("click",event => {
  const b = event.target.closest("button[data-action]");
  if (!b || b.disabled) return;
  try { actions[b.dataset.action](b); }
  catch (e) { error(e.message); }
});
document.addEventListener("input",({target:t}) => {
  if (t.id === "search") { search = t.value; libraryList(); }
  if (t.id === "paste") preview();
  if (t.id === "rowSearch") filterTable();
  if (t.id === "answer" && game?.exam) setResponse(t.value);
  if (t.dataset.head !== undefined) draft.headers[+t.dataset.head] = t.value;
  if (t.dataset.row !== undefined) draft.rows[+t.dataset.row][+t.dataset.col] = t.value;
});
document.addEventListener("change",({target:t}) => {
  if (t.type === "file") { readFile(t).catch(e => error(e.message)); t.value = ""; }
  if (t.id === "header") preview();
  if (t.id === "format") setFormat();
  if (t.id === "group") quizInfo(true);
  if (["from","to"].includes(t.id)) {
    const other = $(t.id === "from" ? "#to" : "#from");
    if (t.value === other.value) other.value = t.value === "0" ? "1" : "0";
    quizInfo();
  }
  if (t.id === "missOnly") quizInfo();
});
document.addEventListener("keydown",e => {
  if (e.isComposing || e.metaKey || e.ctrlKey || e.altKey || modal.open || !game || game.finished) return;
  if (e.key === "Escape") { e.preventDefault(); leave(); return; }
  if (e.key === "Enter" && e.repeat) { e.preventDefault(); return; }
  if (game.answered || e.repeat) return;
  if (game.kind !== "practice") return studyKeys(e);
  if (game.typing && e.key === "Enter" && e.target.id === "answer") { e.preventDefault(); actions.answer(); }
  if (!game.typing && /^[1-4]$/.test(e.key) && game.choices[+e.key-1]) answer(game.choices[+e.key-1]);
});
window.addEventListener("beforeunload",e => {
  if ((game && !game.finished) || (modal.open && $("#title"))) { e.preventDefault(); e.returnValue = true; }
});
home();
