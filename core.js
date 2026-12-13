// The same study logic runs in the browser and in the Node test suite.
(function (root) {
  "use strict";
  const MAX_ROWS = 1000, MAX_COLUMNS = 8, MAX_CELL = 500;
  const key = value => value.normalize("NFC").trim().replace(/\s+/gu, " ").toLowerCase();
  const requireThat = (ok, message) => { if (!ok) throw new Error(message); };

  function validate(headers, rows) {
    requireThat(Array.isArray(headers) && headers.length >= 2 && headers.length <= MAX_COLUMNS,
      "Use 2 to 8 columns.");
    const clean = (value, label, max) => {
      requireThat(typeof value === "string" && value.trim(), label + " is empty.");
      requireThat(value.trim().length <= max, label + " is longer than " + max + " characters.");
      return value.trim();
    };
    const names = headers.map((name, i) => clean(name, "Heading " + (i + 1), 50));
    requireThat(new Set(names.map(key)).size === names.length, "Give each column a different heading.");
    requireThat(Array.isArray(rows) && rows.length && rows.length <= MAX_ROWS,
      "Include between 1 and 1,000 rows.");
    const data = rows.map((row, i) => {
      requireThat(Array.isArray(row) && row.length === names.length,
        "Row " + (i + 1) + " needs " + names.length + " cells.");
      return row.map((value, j) => clean(value, "Row " + (i + 1) + ", " + names[j], MAX_CELL));
    });
    return { headers: names, rows: data };
  }

  function delimiter(text) {
    let quoted = false;
    const counts = new Map([["\t", 0], [",", 0], [";", 0]]);
    for (const c of text) {
      if (c === '"') quoted = !quoted;
      if (quoted) continue;
      if (c === "\n") break;
      if (counts.has(c)) counts.set(c, counts.get(c) + 1);
    }
    return [...counts].sort((a,b) => b[1] - a[1])[0][0];
  }

  function parse(text, hasHeader = true) {
    requireThat(typeof text === "string" && text.length <= 2000000, "Choose up to 2 million characters of text.");
    text = text.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n").replace(/^(?:[ \t]*\n)+/, "");
    const sep = delimiter(text), data = [];
    let row = [], value = "", mode = "start";
    for (let i = 0; i <= text.length; i++) {
      const c = text[i] ?? "\n";
      if (mode === "quoted") {
        if (c !== '"') value += c;
        else if (text[i + 1] === '"') { value += '"'; i++; }
        else mode = "closed";
      } else if (c === sep || c === "\n") {
        row.push(value.trim());
        requireThat(row.length <= MAX_COLUMNS, "Use at most 8 columns.");
        if (c === "\n") {
          if (row.length > 1 || row[0]) data.push(row);
          row = [];
          requireThat(data.length <= MAX_ROWS + 1, "Use at most 1,000 rows.");
        }
        value = ""; mode = "start";
      } else if (c === '"' && mode === "start") mode = "quoted";
      else if (mode === "closed" && /[ \t]/.test(c)) continue;
      else {
        requireThat(mode !== "closed" && c !== '"', "Check the quotation marks in record " + (data.length + 1) + ".");
        value += c; mode = "plain";
      }
    }
    requireThat(mode !== "quoted", "An opening quote is missing its closing quote.");
    requireThat(data.length && data[0].length >= 2, "Separate the columns with tabs, commas or semicolons.");
    const headers = hasHeader ? data.shift() : data[0].map((_, i) =>
      data[0].length === 2 ? ["Question", "Answer"][i] : "Column " + (i + 1));
    return validate(headers, data);
  }

  // Prefix formula-like cells when exporting for a spreadsheet. JSON backups are lossless.
  function toCSV(deck) {
    const cell = value => {
      const safe = /^[\s\uFEFF]*[=+@-]/u.test(value) ? "'" + value : value;
      return '"' + safe.replaceAll('"', '""') + '"';
    };
    return [deck.headers, ...deck.rows].map(r => r.map(cell).join(",")).join("\r\n") + "\r\n";
  }

  function shuffle(values, random = Math.random) {
    const copy = [...values];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  // A single cue may have several correct answers (e.g. continent -> country).
  // Group them so no valid answer is ever offered as a distractor.
  function questions(rows, from, to) {
    requireThat(from !== to && [from,to].every(i => Number.isInteger(i) && i >= 0 && i < rows[0].length),
      "Choose two different columns.");
    const groups = new Map();
    for (const row of rows) {
      const id = key(row[from]);
      if (!groups.has(id)) groups.set(id, { id, cue: row[from], answers: new Map() });
      const answers = groups.get(id).answers;
      if (!answers.has(key(row[to]))) answers.set(key(row[to]), row[to]);
    }
    return [...groups.values()].map(q => ({...q, answers: [...q.answers.values()]}));
  }

  function accepts(q, value) {
    return q.answers.some(a => key(a) === key(value));
  }

  function options(q, rows, to, random = Math.random) {
    const others = new Map(), valid = new Set(q.answers.map(key));
    for (const row of rows) {
      const value = row[to];
      if (!valid.has(key(value))) others.set(key(value), value);
    }
    const correct = q.answers[Math.floor(random() * q.answers.length)];
    return shuffle([correct, ...shuffle(others.values(), random).slice(0, 3)], random);
  }

  // Notes use a literal :: so commas, equations and quotation marks stay intact.
  function parseNotes(text) {
    requireThat(typeof text === "string" && text.length <= 2000000, "Use up to 2 million characters.");
    const lines = text.replace(/^\uFEFF/,"").split(/\r\n?|\n/).map(s=>s.trim()).filter(Boolean);
    const rows = lines.map((line,i) => {
      const parts = line.split("::").map(s=>s.trim());
      requireThat(parts.length === 2 || parts.length === 3,
        "Line " + (i+1) + " needs a question and answer separated by ::");
      return parts;
    });
    const notes = rows.some(row=>row.length === 3);
    if (notes) for (const row of rows) if (row.length === 2 || !row[2]) row[2] = "—";
    return validate(notes ? ["Question","Answer","Explanation"] : ["Question","Answer"],rows);
  }

  // Explanations are attached to the matching pair, never generated from a guess.
  function prepare(deck,from,to) {
    const qs = questions(deck.rows,from,to);
    const noteIndex = deck.headers.findIndex((h,i) =>
      i !== from && i !== to && /^(explanation|why|notes?|reason|വിവരണം)$/u.test(key(h)));
    if (noteIndex < 0) return qs;
    const byCue = new Map(qs.map(q=>[q.id,q]));
    for (const row of deck.rows) {
      const note = row[noteIndex];
      if (note === "—") continue;
      const q = byCue.get(key(row[from]));
      q.notes ??= [];
      const line = q.answers.length === 1 ? note : row[to]+" — "+note;
      if (!q.notes.includes(line)) q.notes.push(line);
    }
    return qs;
  }

  function sets(qs, size=10) {
    requireThat(Number.isInteger(size) && size>0, "Use a positive set size.");
    const parts = [];
    for (let i=0; i<qs.length; i+=size) {
      const end = Math.min(qs.length,i+size);
      parts.push({label:`Set ${parts.length+1} · ${i+1}–${end}`, items:qs.slice(i,end)});
    }
    return parts;
  }
  function grade(qs, values) {
    return qs.map((q,i)=>{
      const value = typeof values[i] === "string" && values[i].trim() ? values[i].trim() : null;
      return {...q, value, correct:value !== null && accepts(q,value)};
    });
  }
  function secondsLeft(deadline, now=Date.now()) {
    return Math.max(0,Math.ceil((deadline-now)/1000));
  }

  function record(deck, round, when = Date.now()) {
    const { from, to, results, mode } = round;
    const pair = from + "-" + to;
    const missed = new Set(deck.misses[pair] || []);
    for (const r of results) {
      if (r.correct) missed.delete(r.id);
      else missed.add(r.id);
    }
    return {
      ...deck, misses: { ...deck.misses, [pair]: [...missed] },
      history: [{ from, to, when, mode, ...(round.exam ? {exam:true} : {}), total: results.length, score: results.filter(r => r.correct).length },
        ...deck.history].slice(0, 50)
    };
  }

  const themes = ["world", "language", "science", "code", "notes"];
  function restore(text) {
    const data = JSON.parse(text);
    requireThat(data && data.version === 1 && Array.isArray(data.decks), "Choose a Foldwise backup.");
    const ids = new Set();
    const decks = data.decks.map(d => {
      const { headers, rows } = validate(d.headers, d.rows);
      const column = i => Number.isInteger(i) && i >= 0 && i < headers.length;
      requireThat(typeof d.id === "string" && /^[a-z0-9-]{1,64}$/.test(d.id) && !ids.has(d.id),
        "Invalid or repeated deck ID.");
      ids.add(d.id);
      requireThat(typeof d.title === "string" && d.title.trim() && d.title.length <= 70, "Invalid deck title.");
      requireThat(Array.isArray(d.history) && d.history.length <= 50, "Invalid quiz history.");
      const history = d.history.map(({from,to,when,mode,total,score,exam}) => {
        requireThat(column(from) && column(to) && from !== to && Number.isFinite(new Date(when).valueOf()) &&
          typeof when === "number" && ["choice","type"].includes(mode) &&
          Number.isInteger(total) && total > 0 && total <= rows.length &&
          Number.isInteger(score) && score >= 0 && score <= total, "Invalid quiz score.");
        return {from,to,when,mode,total,score,...(exam === true ? {exam:true} : {})};
      });
      const misses = {};
      for (const [pair, values] of Object.entries(d.misses || {})) {
        const [from,to] = pair.split("-").map(Number);
        requireThat(/^\d-\d$/.test(pair) && column(from) && column(to) && from !== to && Array.isArray(values),
          "Invalid review list.");
        const valid = new Set(rows.map(r => key(r[from])));
        requireThat(values.every(v => valid.has(v)), "Invalid review item.");
        misses[pair] = [...new Set(values)];
      }
      return { id: d.id, title: d.title.trim(), theme: themes.includes(d.theme) ? d.theme : "notes",
        headers, rows, history, misses };
    });
    return { version: 1, decks, selected: ids.has(data.selected) ? data.selected : decks[0]?.id ?? null };
  }
  const api = { parseNotes, prepare, grade, sets, secondsLeft, key, validate, parse, toCSV, questions, accepts, options, shuffle, record, restore, themes };
  if (typeof module !== "undefined") module.exports = api;
  else root.Foldwise = api;
})(globalThis);
