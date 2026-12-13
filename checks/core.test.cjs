"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const F = require("../core.js");
const rows = [["India","Asia"],["Peru","South America"],["Japan","Asia"],["Japan","ASIA"],["Kenya","Africa"]];
const deck = { id:"test", title:"Places", theme:"world", headers:["Country","Continent"], rows, misses:{}, history:[] };
const round = (id,correct,from=0,to=1) => ({from,to,mode:"type",results:[{id,correct}]});
const backup = (...decks) => JSON.stringify({version:1,selected:"test",decks});

test("parses quoted CSV, CRLF, blank lines and embedded quotes",()=>{
  const d = F.parse('\uFEFF\r\n"Name, first",Meaning\r\n"a""b","long\r\nline"\r\n');
  assert.deepEqual(d,{headers:["Name, first","Meaning"],rows:[['a"b',"long\nline"]]});
});
test("accepts tabs, semicolons and a headerless table",()=>{
  assert.deepEqual(F.parse("1\t2\n3\t4",false).headers,["Question","Answer"]);
  assert.deepEqual(F.parse("Q;A\nx;y").rows,[["x","y"]]);
  assert.deepEqual(F.parse("a\tb\tc",false).headers,["Column 1","Column 2","Column 3"]);
});
test("rejects duplicate headings, empty answers, unequal rows and invalid quoting",()=>{
  for(const invalid of ["","","a,b","X,x\n1,2","A,B\n1,","A,B\n1,2,3",'A,B\n"one,two','A,B\n"a"x,y'])
    assert.throws(()=>F.parse(invalid));
});
test("enforces length and dimension limits",()=>{
  assert.throws(()=>F.parse("Q,A\n"+"x".repeat(501)+",y"));
  assert.equal(F.parse("Q,A\n"+"x,y\n".repeat(1000)).rows.length,1000);
  assert.throws(()=>F.parse("Q,A\n"+"x,y\n".repeat(1001)));
  assert.throws(()=>F.parse("a,b,c,d,e,f,g,h,i\n1,2,3,4,5,6,7,8,9"));
});
test("preserves Unicode, commas, newlines and quotes when exporting",()=>{
  const d = {headers:["Term","Note"],rows:[["سلام",'Example, "quoted"'],["നമസ്കാരം","A\nB"]]};
  assert.deepEqual(F.parse(F.toCSV(d)),d);
});
test("prefixes formula-like values on spreadsheet export only",()=>{
  const d = {headers:["Q","A"],rows:[["=1+1","@reference"]]};
  assert.deepEqual(F.parse(F.toCSV(d)).rows,[["'=1+1","'@reference"]]);
  assert.equal(d.rows[0][0],"=1+1");
});
test("matches case, extra spacing and Unicode composition but keeps accents",()=>{
  const q = {answers:["New Delhi","Brasília"]};
  assert.ok(F.accepts(q," NEW   delhi "));
  assert.ok(F.accepts(q,"Brasi\u0301lia"));
  assert.ok(!F.accepts(q,"Brasilia"));
});
test("groups equivalent prompts and answers in each direction",()=>{
  assert.equal(F.questions(rows,0,1).length,4);
  assert.deepEqual(F.questions(rows,1,0)[0].answers,["India","Japan"]);
  assert.deepEqual(F.questions(rows,0,1)[2].answers,["Asia"]);
});
test("rejects invalid column selections",()=>{
  for (const cols of [[0,0],[0,2],[-1,1],[1,1.5]]) assert.throws(()=>F.questions(rows,...cols));
});
test("multiple choice never offers another valid answer as a distractor",()=>{
  for(const q of F.questions(rows,1,0)){
    for(const value of [0,0.35,0.999]){
      const opts = F.options(q,rows,0,()=>value);
      assert.equal(opts.filter(a=>F.accepts(q,a)).length,1);
      assert.equal(new Set(opts.map(F.key)).size,opts.length);
      assert.ok(opts.length<=4);
    }
  }
});
test("a one-answer table signals the need for typed recall",()=>{
  assert.deepEqual(F.options({answers:["a"]},[["q","a"]],1),["a"]);
});
test("shuffling does not mutate the table",()=>{
  const a = [1,2,3];
  assert.deepEqual(F.shuffle(a,()=>0),[2,3,1]);
  assert.deepEqual(a,[1,2,3]);
});
test("misses persist across short rounds and are separate by direction",()=>{
  let current = F.record(deck,round("india",false));
  current = F.record(current,round("peru",false));
  current = F.record(current,round("asia",true,1,0));
  assert.deepEqual(current.misses["0-1"],["india","peru"]);
  current = F.record(current,round("india",true));
  assert.deepEqual(current.misses["0-1"],["peru"]);
  assert.deepEqual(deck.misses,{});
});
test("limits history to the most recent 50 scores",()=>{
  let current = deck;
  for(let i=0;i<55;i++) current = F.record(current,round("india",true),i);
  assert.equal(current.history.length,50);
  assert.equal(current.history[0].when,54);
  assert.equal(current.history.at(-1).when,5);
});
test("restores all scores and missed questions without changing the original",()=>{
  const current = F.record(deck,round("india",false),500);
  assert.deepEqual(F.restore(backup(current)),JSON.parse(backup(current)));
  assert.equal(F.restore(backup()).selected,null);
});
test("rejects unknown formats, duplicate ids, impossible scores and stale review items",()=>{
  const current = F.record(deck,round("india",false),500);
  current.history[0].score = 4;
  for (const data of ["{}",backup(deck,deck),backup(current),backup({...deck,misses:{"0-1":["missing"]}}),backup({...deck,id:'"bad'})])
    assert.throws(()=>F.restore(data));
});

test("notes preserve punctuation, skip blank lines and support optional explanations",()=>{
  const data=F.parseNotes('What, exactly? :: "Hi!" :: It is a greeting.\n\n  Water :: വെള്ളം');
  assert.deepEqual(data.headers,["Question","Answer","Explanation"]);
  assert.deepEqual(data.rows,[["What, exactly?",'"Hi!"',"It is a greeting."],["Water","വെള്ളം","—"]]);
  assert.equal(F.prepare(data,0,1)[1].notes,undefined);
  assert.throws(()=>F.parseNotes("one :: 1\nmissing"),/Line 2/);
  assert.throws(()=>F.parseNotes("too :: many :: fields :: here"));
});
test("grouped cues retain explanations in both directions and never leak an answer column",()=>{
  const data=F.parseNotes("a :: X :: First\nA :: Y :: Second\nb :: Z :: Third");
  assert.deepEqual(F.prepare(data,0,1)[0].notes,["X — First","Y — Second"]);
  assert.deepEqual(F.prepare(data,1,0)[1].notes,["Second"]);
  assert.equal(F.prepare(data,0,2)[0].notes,undefined);
});
test("study sets keep table order, never overlap and retain the final partial set",()=>{
  const source=Array.from({length:31},(_,i)=>i);
  const sets=F.sets(source);
  assert.deepEqual(sets.map(s=>s.items.length),[10,10,10,1]);
  assert.deepEqual(sets.flatMap(s=>s.items),source);
  assert.throws(()=>F.sets(source,0));
});
test("exam grading treats blanks as skipped and preserves the original order",()=>{
  const qs=F.prepare(deck,0,1);
  const graded=F.grade(qs,[" asia ","","x",null]);
  assert.deepEqual(graded.map(r=>r.correct),[true,false,false,false]);
  assert.deepEqual(graded.map(r=>r.value),["asia",null,"x",null]);
  assert.equal(qs[0].value,undefined);
  const d=F.record(deck,{from:0,to:1,mode:"type",exam:true,results:graded});
  assert.equal(d.history[0].score,1);
  assert.equal(d.misses["0-1"].length,3);
  assert.deepEqual(F.restore(JSON.stringify({version:1,selected:d.id,decks:[d]})).decks,[d]);
});
test("the countdown rounds up while there is time left and stops at zero",()=>{
  assert.deepEqual([0,1,999,1000,1001,9000].map(t=>F.secondsLeft(1001,t)),[2,1,1,1,0,0]);
});
