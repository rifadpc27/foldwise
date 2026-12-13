"use strict";

// Keep the English sample's alternatives relevant. Match both the cue and the
// answer so edits to a sample still fall back to the user's own table.
const englishAlternatives = new Map();
function studyOptions(q,deck,from,to) {
  if (deck.id==="english" && from===0 && to===1 && q.answers.length===1) {
    const options=englishAlternatives.get(q.cue);
    if (options?.includes(q.answers[0])) {
      const others=options.filter(value=>value!==q.answers[0]);
      return F.shuffle([q.answers[0],...F.shuffle(others).slice(0,3)]);
    }
  }
  return F.options(q,deck.rows,to);
}
function buildEnglishSample() {
  const data = Foldwise.parseNotes(`What reading method gives you the main idea quickly? :: Skimming :: Look at the title, headings and topic sentences to get the gist.
Which reading method helps you find a train time? :: Scanning :: Your eyes move over the page looking for one specific detail.
Which SQ3R step involves recalling information with the book closed? :: Recite :: Reciting tests what you can explain from memory.
Which SQ3R step involves revisiting your notes and correcting gaps? :: Review :: Review comes after recall. It helps you check what you forgot.
Which SQ3R step comes first? :: Survey :: Preview the structure before forming questions.
Which reading approach involves questioning and annotating as you read? :: Active reading :: You interact with the material by writing questions or summarizing.
Which reading approach examines whether evidence supports a claim? :: Analytical reading :: You examine the argument and the reasoning behind it.
Which skill focuses on understanding a speaker’s feelings? :: Empathetic listening :: Pay attention to the person’s perspective and emotions.
Is smiling verbal or nonverbal communication? :: Nonverbal :: Facial expressions communicate without words.
Is writing a letter verbal or nonverbal communication? :: Verbal :: A letter uses written words. Body language includes gestures and expressions.
Which part of speech names a person, place, thing or idea? :: Noun :: Student, library and courage each name something.
Which part of speech replaces a noun phrase? :: Pronoun :: In “She arrived”, she can stand for a named person.
Which part of speech describes a noun? :: Adjective :: In “a bright lamp”, bright describes the lamp.
What is the part of speech of “quietly” in “She spoke quietly”? :: Adverb :: It describes how she spoke.
What is the part of speech of “and” in “tea and coffee”? :: Conjunction :: It joins two nouns of equal grammatical status.
What is the part of speech of “under” in “under the table”? :: Preposition :: It shows where something is in relation to the table.
What is the part of speech of “Ouch!”? :: Interjection :: It expresses a sudden feeling.
What is the part of speech of “runs” in “He runs daily”? :: Verb :: It expresses the action performed by the subject.
Which indefinite article fits “___ hour”? :: An :: Hour begins with a vowel sound because the h is silent.
Which indefinite article fits “___ university”? :: A :: University begins with a consonant sound, like the first sound in you.
Which tense is used in “I was studying”? :: Past continuous :: Was or were plus the -ing form describes an action in progress in the past.
Complete “They ___ playing when it rained” with was or were. :: Were :: Use “were” with “they” in the past continuous.
Complete “She ___ reading when I arrived” with was or were. :: Was :: Use “was” with “she” in the past continuous.
Complete “The exam is ___ Monday” with at, in or on. :: On :: Use on with days of the week.
Complete “Meet me ___ 9 am” with at, in or on. :: At :: Use at with a specific clock time.
Complete “We graduate ___ June” with at, in or on. :: In :: Use in with months.
What is a word with a similar meaning called? :: Synonym :: Big and large can describe the same size.
What is a word with the opposite meaning called? :: Antonym :: Hot and cold express opposite meanings.
Which field studies speech sounds and how people produce them? :: Phonetics :: Phonetics deals with how sounds are made, transmitted and heard.
Which email field summarizes the message for the recipient? :: Subject :: A clear subject helps the reader understand the purpose before opening it.`);
  const groups=[
    ["Skimming","Scanning","Active reading","Analytical reading"],
    ["Survey","Question","Read","Recite","Review"],
    ["Empathetic listening","Critical listening","Selective listening","Informational listening"],
    ["Verbal","Nonverbal"],
    ["Noun","Pronoun","Adjective","Adverb","Conjunction","Preposition","Interjection","Verb"],
    ["A","An","The","No article"],
    ["Past continuous","Simple past","Past perfect","Present continuous"],
    ["Was","Were"],
    ["At","In","On"],
    ["Synonym","Antonym","Homophone","Homonym"],
    ["Phonetics","Semantics","Syntax","Morphology"],
    ["Subject","To","Cc","Bcc"]
  ];
  for (const [cue,answer] of data.rows) {
    const options=groups.find(group=>group.includes(answer));
    if (options) englishAlternatives.set(cue,options);
  }
  return {id:"english",theme:"notes",title:"English revision",...data,history:[],misses:{}};
}
// Populate question alternatives even when the browser restores an existing library.
const englishSample = buildEnglishSample();
function englishDeck() { return structuredClone(englishSample); }
function malayalamDeck() {
  return {id:"malayalam",theme:"language",title:"Everyday Malayalam",history:[],misses:{},
    ...F.parse(`English,മലയാളം
Water,വെള്ളം
Book,പുസ്തകം
Friend,സുഹൃത്ത്
Home,വീട്
Thank you,നന്ദി
Rain,മഴ
Sky,ആകാശം
Flower,പൂവ്
Sun,സൂര്യൻ
School,വിദ്യാലയം
River,നദി
Time,സമയം`)};
}
function browseSamples() {
  show("Sample decks",`<p>Open a saved sample or add a new one to your decks.</p>
    ${samples().decks.map(d=>btn("sample",`<span class="tile ${d.theme}">${icon(d.theme,21)}</span>
     <span class="decktitle"><strong>${esc(d.title)}</strong><small>${plural(d.rows.length,"row")}</small></span>
     ${icon(state.decks.some(x=>x.id===d.id)?"arrow":"plus")}`,"deck sample",
      `data-id="${d.id}"`)).join("")}`);
}

let dark = false;
try { dark = localStorage.getItem("foldwise-theme") === "dark"; } catch {}
document.documentElement.classList.toggle("dark",dark);
function themeControl() {
  return tool("theme",dark?"sun":"moon","Use "+(dark?"light":"dark")+" theme");
}
function toggleTheme() {
  dark = !dark;
  document.documentElement.classList.toggle("dark",dark);
  try { localStorage.setItem("foldwise-theme",dark ? "dark":"light"); } catch {}
  $('[data-action="theme"]').outerHTML = themeControl();
  $('[data-action="theme"]').focus({preventScroll:true});
}
function progressStrip(d) {
  const last = d.history[0];
  if (!last) return "";
  const missed = d.misses[last.from+"-"+last.to]?.length || 0;
  const percent = Math.round(last.score*100/last.total);
  return `<div class="lastScore">
    <div class="ring" style="--score:${percent}%"><b>${percent}%</b></div>
    <div class="scoreText"><strong>Last ${last.exam ? "exam" : "quiz"} · ${last.score} of ${last.total} correct</strong>
      <small>${esc(d.headers[last.from])} → ${esc(d.headers[last.to])}</small></div>
    ${missed ? btn("review",icon("retry",16)+"Review "+missed,"secondary") :
      btn("history",icon("history",17)+"History","plain accent")}</div>`;
}
function filterTable() {
  const query = F.key($("#rowSearch").value);
  const data = selected().rows;
  let count = 0;
  document.querySelectorAll("#table tbody tr").forEach((tr,i) => {
    tr.hidden = !!query && !data[i].some((value,j) => !hidden.has(j) && F.key(value).includes(query));
    if (!tr.hidden) count++;
  });
  $("#found").textContent = query ? `${count} of ${plural(data.length,"row")} · searching visible columns` : "";
}
function setFormat() {
  const notes = $("#format").value === "notes";
  $("#header").parentElement.hidden = notes;
  $("#paste").placeholder = notes ? "What is 2 + 2? :: 4 :: Two pairs make four.\nWhat is 3 × 3? :: 9" :
    "Term,Meaning\nNoun,A naming word\nVerb,An action or state";
  $("#formatHelp").textContent = notes ? "One question per line. Use :: between the question, answer and optional explanation." :
    "Paste a table or import CSV or TSV. A column named Explanation adds feedback to your answers.";
  preview();
}

let clock, kind = "practice";
function setup(type = "practice", reviewOnly = false) {
  kind = type;
  const d = selected(), last = d.history[0], cards = type === "cards";
  const select = (label,id,current) => `<label>${label}<select id="${id}">${d.headers.map((h,j) =>
    `<option value="${j}" ${j === current ? "selected" : ""}>${esc(h)}</option>`).join("")}</select></label>`;
  show(cards ? "Flashcards" : "Start a quiz",`${cards ? "" : `<div class="tabs" role="group" aria-label="Quiz type">
    ${btn("practice",icon("play",15)+"Practice")}${btn("exam",icon("clock",17)+"Exam")}</div>`}
    <div class="directions">${select("Question","from",last?.from ?? 0)}
    ${tool("swap","sync","Swap columns")}${select("Answer","to",last?.to ?? 1)}</div>
    ${cards ? "" : `<fieldset><legend>Answer mode</legend><div class="modes">
    <label><input type="radio" name="mode" value="choice" ${last?.mode !== "type" ? "checked" : ""}>
      <span>${icon("list",20)}Multiple choice</span></label>
    <label><input type="radio" name="mode" value="type" ${last?.mode === "type" ? "checked" : ""}>
      <span>${icon("keyboard",20)}Type answers</span></label></div></fieldset>`}
    <label class="tick" id="missLabel"><input type="checkbox" id="missOnly" ${reviewOnly?"checked":""}><span></span></label>
    <div class="split"><label class="field">Study set<select id="group"></select></label>
      <label class="field">${cards?"Cards":"Questions"}<select id="length"></select></label></div>
    <label class="field" id="timeLabel" hidden>Time limit<select id="minutes">
      ${[0,1,5,10,15,20,30,45,60,90].map(n=>`<option value="${n}" ${n===15?"selected":""}>${n?plural(n,"minute"):"No limit"}</option>`).join("")}</select></label>
    <label class="tick" id="repeatLabel" hidden><input type="checkbox" id="repeat">Repeat missed questions until perfect</label>
    <small id="roundInfo"></small><div class="end">${btn("begin","","primary full")}</div>`);
  changeKind(type);
  quizInfo();
}
function changeKind(type) {
  kind = type;
  for (const b of modal.querySelectorAll(".tabs button")) b.setAttribute("aria-pressed",b.dataset.action===kind);
  $("#timeLabel").hidden = kind !== "exam";
  $("#repeatLabel").hidden = kind !== "practice";
  $("#roundInfo").textContent = {practice:"Shuffled questions with instant feedback. Any matching answer counts.",
    exam:"Change answers and flag questions before submitting. The timer submits automatically. Skipped questions count as missed.",
    cards:"Reveal each answer, then choose Again or Got it. Flashcards don’t affect your scores."}[kind];
  $('[data-action="begin"]').innerHTML = {practice:"Begin quiz",exam:"Begin exam",cards:"Study cards"}[kind]+" "+icon("arrow");
}
function roundData() {
  const d = selected(), from = +$("#from").value, to = +$("#to").value;
  const all = F.prepare(d,from,to), missed = new Set(d.misses[from+"-"+to] || []);
  const review = all.filter(q => missed.has(q.id));
  const subset = $("#missOnly").checked && review.length ? review : all;
  const sets = F.sets(subset);
  const qs = sets[+$("#group").value-1]?.items || subset;
  return {from,to,review,subset,sets,qs};
}
function quizInfo(keepSet=false) {
  const {review,sets,subset,qs} = roundData();
  $("#missLabel").hidden = !review.length;
  if (!review.length) $("#missOnly").checked = false;
  $("#missLabel span").textContent = "Only missed questions ("+review.length+")";
  if (!keepSet) {
    $("#group").innerHTML = `<option value="0">${$("#missOnly").checked?"All missed":"Full deck"}</option>` +
      (sets.length>1 ? sets.map((s,i)=>`<option value="${i+1}">${s.label}</option>`).join("") : "");
  }
  const count = keepSet ? qs.length : subset.length;
  $("#length").innerHTML = [...[5,10,15,20,30,50,100].filter(n=>n<count),count].map(n=>
    `<option value="${n}" ${n===Math.min(count,30)?"selected":""}>${n===count?"All "+n:n}</option>`).join("");
}
function beginRound() {
  const {from,to,qs} = roundData();
  start(from,to,$('input[name="mode"]:checked')?.value || "choice",F.shuffle(qs).slice(0,+$("#length").value),
    {kind, minutes:+$("#minutes").value, repeat:kind==="practice" && $("#repeat").checked});
}
function start(from,to,mode,qs,settings={}) {
  clearInterval(clock);
  const {kind="practice",minutes=0,repeat=false,original=qs,pass=1,firstResults=null} = settings;
  const exam = kind==="exam", cards = kind==="cards";
  game = {from,to,mode,qs,kind,exam,repeat,original,pass,firstResults,results:[],answered:false,finished:false};
  modal.close();
  $("#actions").innerHTML = btn("exit",icon("x")+"Exit "+(cards?"cards":exam?"exam":"quiz"),"secondary");
  app.className = "wrap playing";
  window.scrollTo(0,0);
  if (cards) {
    game.queue = [...qs];
    return card();
  }
  if (exam) {
    Object.assign(game,{index:0, flags:new Set(), values:qs.map(()=>null), variants:[],
      deadline:minutes ? Date.now()+minutes*60000 : 0});
    if (minutes) clock = setInterval(tick,250);
    return examQuestion();
  }
  question();
}
function explanation(q) {
  return (q.notes || []).map(n=>`<p class="explain" dir="auto">${esc(n)}</p>`).join("");
}
function card(reveal=false) {
  const d = selected(), q=game.queue[0], total=game.qs.length, done=total-game.queue.length;
  game.flipped = reveal;
  if (!q) {
    game.finished = true;
    $("#actions").innerHTML = btn("home",icon("back")+"Back to deck","secondary");
    app.innerHTML = `<section class="paper results"><div class="prompt ${d.theme}">
      <small>Flashcards complete</small><h1>${plural(done,"card")} learned</h1>
      <div class="buttons">${btn("again","Study again","secondary")}${btn("testCards","Quiz these cards","primary")}</div></div></section>`;
  } else {
    app.innerHTML = `<div class="quiz"><div class="between"><span class="quiztitle">${icon(d.theme,20)}${esc(d.title)}</span>
      <strong>${done} / ${total} learned</strong></div>
      <progress value="${done}" max="${total}" aria-label="Learned"></progress>
      <section class="paper"><div class="prompt ${d.theme}"><small>${esc(d.headers[game.from])}</small>
      <h1 dir="auto">${esc(q.cue)}</h1></div><div class="answers flash">
      ${reveal?`<small>${esc(d.headers[game.to])}</small><h2 dir="auto">${esc(q.answers.join(" · "))}</h2>
        ${explanation(q)}<div class="buttons">${btn("later",icon("retry")+"Again","secondary")}${btn("learned",icon("check")+"Got it","primary")}</div>`:
        `${btn("flip",icon("eye")+"Reveal answer","primary")}<small>Try to recall the answer first.</small>`}</div></section></div>`;
  }
  app.focus();
  window.scrollTo(0,0);
}
function rateCard(again) {
  const q = game.queue.shift();
  if (again) game.queue.push(q);
  card();
}

function tick() {
  if (!game?.exam || game.finished || !game.deadline) return false;
  const left = F.secondsLeft(game.deadline);
  if (!left) {
    submitExam(true);
    return true;
  }
  const text = `${Math.floor(left/60)}:${String(left%60).padStart(2,"0")}`;
  for (const timer of document.querySelectorAll(".timeLeft")) {
    if (timer.textContent !== text) timer.textContent = text;
    timer.classList.toggle("bad",left<=60);
  }
  return false;
}
document.addEventListener("visibilitychange",()=>{ if(!document.hidden) tick(); });
function examQuestion(index=game.index) {
  if (tick() || game.finished) return;
  game.index = index;
  const d = selected(), {from,to,mode,qs,values,flags,variants} = game;
  const q = qs[index], value = values[index], last = index===qs.length-1;
  game.choices = variants[index] ??= mode==="choice" ? studyOptions(q,d,from,to) : [];
  game.typing = game.choices.length < 2;
  app.innerHTML = `<div class="quiz">
    <div class="between"><span class="quiztitle">${icon(d.theme,20)}${esc(d.title)}</span>
    ${game.deadline?`<strong class="timer">${icon("clock",18)}<span class="timeLeft" role="timer"></span></strong>`:"<strong>Exam</strong>"}</div>
    <progress value="${values.filter(Boolean).length}" max="${qs.length}" aria-label="Answered"></progress>
    <section class="paper"><div class="between examBar"><strong>Question ${index+1} of ${qs.length}</strong>
    ${btn("flag",icon("flag",17)+"Flag","flag plain",`aria-pressed="${flags.has(index)}"`)}</div>
    <div class="prompt ${d.theme}"><small>${esc(d.headers[from])}</small><h1 dir="auto">${esc(q.cue)}</h1></div>
    <div class="answers"><h3>${esc(d.headers[to])}${q.answers.length>1?" · any matching answer":""}</h3>
    ${game.typing ? `<input id="answer" aria-label="Your answer" autocomplete="off" spellcheck="false" maxlength="500" dir="auto" placeholder="Type your answer" value="${esc(value||"")}">` :
    `<div class="choices">${game.choices.map((a,j)=>btn("choice",`<kbd>${j+1}</kbd><span dir="auto">${esc(a)}</span>`,
      "choice",`data-n="${j}" aria-pressed="${value===a}"`)).join("")}</div>`}
    <div class="examNav">${btn("prev",icon("back",16)+"Back","plain",index===0?"disabled":"")}
      ${btn("clearAnswer","Clear","plain",value===null?"disabled":"")}
      ${last?btn("summary","Review & submit","primary"):btn("forward","Next"+icon("arrow",16),"primary")}</div>
    </div></section><div class="between nextRow"><small id="answered"></small>${!last?btn("summary","Review & submit","plain accent"):""}</div></div>`;
  updateCount();
  tick();
  if (game.typing) $("#answer").focus(); else app.focus();
  window.scrollTo(0,0);
}
function setResponse(value) {
  if (tick() || game.finished) return;
  game.values[game.index] = value.trim() ? value : null;
  document.querySelectorAll(".choice").forEach((el,j)=>el.setAttribute("aria-pressed",game.choices[j]===value));
  updateCount();
}
function updateCount() {
  const answered=game.values.filter(Boolean).length;
  $("progress").value = answered;
  $('[data-action="clearAnswer"]').disabled = game.values[game.index]===null;
  $("#answered").textContent = `${answered} answered · ${game.flags.size} flagged`;
}
function flagQuestion(b) {
  const {flags,index}=game;
  if (flags.has(index)) flags.delete(index); else flags.add(index);
  b.setAttribute("aria-pressed",flags.has(index));
  updateCount();
}
function showSummary() {
  if (tick() || game.finished) return;
  const blank=game.values.filter(v=>v===null).length;
  show("Review exam",`<div class="between"><strong>${blank} unanswered · ${game.flags.size} flagged</strong>
    ${game.deadline?'<strong class="timeLeft" role="timer"></strong>':""}</div>
    <p>Choose a question to revisit it. Filled numbers have answers. Blank answers count as missed.</p>
    <div class="numbers">${game.values.map((v,i)=>btn("jump",`${i+1}${game.flags.has(i)?icon("flag",12):""}`,
      v===null?"":"filled",`data-i="${i}" aria-label="Question ${i+1}, ${v===null?"unanswered":"answered"}${game.flags.has(i)?", flagged":""}"`)).join("")}</div>
    <div class="end">${btn("close","Go back","secondary")}${btn("submit","Submit exam","primary")}</div>`);
  tick();
}
function submitExam(expired=false) {
  if (!game?.exam || game.finished) return;
  modal.close();
  game.expired = expired || !!game.deadline && !F.secondsLeft(game.deadline);
  game.results = F.grade(game.qs,game.values);
  finish();
}
function studyKeys(e) {
  if (game.kind==="cards") {
    if (!game.flipped && (e.key===" " || e.key==="Enter") && e.target.tagName!=="BUTTON") {
      e.preventDefault(); card(true);
    }
    return;
  }
  if (!game.typing && /^[1-4]$/.test(e.key) && game.choices[+e.key-1]) setResponse(game.choices[+e.key-1]);
  if (game.typing && e.key==="Enter" && e.target.id==="answer") {
    e.preventDefault();
    if (game.index+1<game.qs.length) examQuestion(game.index+1); else showSummary();
  }
}
