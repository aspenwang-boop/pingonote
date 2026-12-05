"use strict";

const $ = (selector, parent = document) => parent.querySelector(selector);
const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
const key = "french-notes.corps.v1";
const esc = (value = "") => String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
const tr = (zh, en) => `<span class="tr" lang="zh-Hant">${esc(zh)}</span><span class="tr" lang="en">${esc(en)}</span>`;
const help = ([fr, zh, en]) => esc(fr) + tr(zh, en);
const list = (length) => Array(length).fill("");
const languageOptions = ["fr","zh","en"];
let stored = {};
try { stored = JSON.parse(localStorage.getItem(key) || "{}") || {}; } catch { /* unavailable storage */ }
const cleanList = (value, size) => list(size).map((_, i) => typeof value?.[i] === "string" ? value[i] : "");
const state = {
  language: languageOptions.includes(stored.language) ? stored.language : "zh",
  pain: cleanList(stored.pain, 5),
  sleep: cleanList(stored.sleep, 5),
  matches: [...new Set(Array.isArray(stored.matches) ? stored.matches.filter(i => Number.isInteger(i) && i >= 0 && i < 5) : [])],
  oral: cleanList(stored.oral, 5),
  draft: typeof stored.draft === "string" ? stored.draft : ""
};
function save() {
  try { localStorage.setItem(key, JSON.stringify(state)); } catch { /* keep the current session usable */ }
}
const diagram = $("#diagram");
const labels = $("#body-labels");
const detail = $("#body-detail");
let mode = "labels", filter = "all", selected = "tete", hovered = null;
const revealed = new Set();
const bodyWords = Object.fromEntries(NOTES.body.map(row => [row[0], row]));
const speaker = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4zM16 9a4 4 0 0 1 0 6m2-8a7 7 0 0 1 0 10"/></svg>';
const speechAvailable = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
const labelFor = id => $(`[data-part="${id}"]`, labels);
const genderName = gender => gender === "m" ? "Masculin" : "Féminin";
const markerNumber = i => String(i + 1).padStart(2, "0");
const mobileDiagram = matchMedia("(max-width: 530px)");

$("#body-regions").innerHTML = NOTES.body.map(([id,,,,,g,x,y,,,,rx,ry,back]) =>
  `<ellipse data-region="${id}" class="region ${g}${back ? " back" : ""}" cx="${id === "tete" ? 380 : x}" cy="${id === "tete" ? 75 : y}" rx="${rx}" ry="${ry}"/>`
).join("");
$("#body-leaders").innerHTML = NOTES.body.map(([id,,,,,g,x,y,row,side,,,,back]) => {
  const left = side === "left";
  const bend = left ? (x < 323 ? 267 : 259) : 499;
  return `<path data-leader="${id}" class="leader ${g}${back ? " back" : ""}" d="M${left ? 178 : 582} ${row}H${bend}L${x} ${y}"/>`;
}).join("") + NOTES.body.map(([id,,,,,g,x,y]) =>
  `<circle data-point="${id}" class="point ${g}" cx="${x}" cy="${y}" r="4.3"/>`
).join("");
labels.innerHTML = NOTES.body.map(([id,word,,,,g,x,y,row,side], i) =>
  `<button type="button" class="body-label ${g} ${side}" data-part="${id}" aria-controls="body-detail" style="--x:${x};--y:${y};--row:${row / 4.8}%"><i class="dot" aria-hidden="true"></i><span class="marker-index">${markerNumber(i)}</span><span class="marker-word">${esc(word)}</span></button>`
).join("");

function updateDiagramNote() {
  $("#diagram-note").textContent = mobileDiagram.matches
    ? "Touchez un repère."
    : mode === "recall" ? "Choisissez un repère." : "Survolez ou choisissez un mot.";
}
function renderDetail(id) {
  if (detail.dataset.word === (id || "")) return;
  detail.dataset.word = id || "";
  if (!id) {
    detail.innerHTML = `<div class="detail-top"><p class="eyebrow">FICHE DU MOT</p></div><h3 class="detail-word">À vous</h3><p class="detail-translation">${help(NOTES.ui[mode === "recall" ? "recallHint" : "labelHint"])}</p>`;
    return;
  }
  const [,word,zh,en,example,g,,,,,,,,back] = bodyWords[id];
  detail.innerHTML = `<div class="detail-top"><p class="eyebrow">FICHE DU MOT</p>
    ${speechAvailable ? `<button class="icon-button" type="button" id="pronounce" aria-label="Écouter : ${esc(word)}" title="Écouter la prononciation">${speaker}</button>` : ""}</div>
    <h3 class="detail-word ${g}">${esc(word)}</h3>
    <p class="detail-meta"><i class="dot ${g}"></i> ${genderName(g)}${back ? " · Vue arrière" : ""}</p>
    <div class="detail-translation">${tr(zh,en)}</div>
    <blockquote class="detail-example">${esc(example)}</blockquote>
    ${back ? `<p class="detail-note">${help(NOTES.ui.backHint)}</p>` : ""}
    <p id="speech-status" class="exercise-status" role="status"></p>`;
}
function updateBody() {
  diagram.dataset.mode = mode;
  updateDiagramNote();
  $$("button[data-mode]").forEach(button => button.setAttribute("aria-pressed", button.dataset.mode === mode));
  $$("button[data-filter]").forEach(button => button.setAttribute("aria-pressed", button.dataset.filter === filter));
  const active = hovered || selected;
  NOTES.body.forEach(([id,word,,,,g], i) => {
    const button = labelFor(id);
    const allowed = filter === "all" || filter === g;
    const isRevealed = mode === "labels" || revealed.has(id);
    button.hidden = !allowed;
    button.classList.toggle("unrevealed", !isRevealed);
    button.classList.toggle("active", active === id);
    button.setAttribute("aria-pressed", selected === id);
    button.setAttribute("aria-label", isRevealed ? word : `Repère ${markerNumber(i)}, ${genderName(g).toLowerCase()}`);
    for (const attr of ["leader","point","region"]) {
      const element = $(`[data-${attr}="${id}"]`, diagram);
      element.classList.toggle("active", allowed && id === active);
      element.classList.toggle("excluded", !allowed);
    }
  });
  renderDetail(active);
}
$$("[data-part]", labels).forEach(button => {
  const id = button.dataset.part;
  button.addEventListener("pointerenter", event => {
    if (event.pointerType !== "touch" && (mode === "labels" || revealed.has(id))) {
      hovered = id;
      updateBody();
    }
  });
  button.addEventListener("pointerleave", () => {
    if (hovered === id) { hovered = null; updateBody(); }
  });
  button.addEventListener("click", () => {
    hovered = null;
    selected = id;
    revealed.add(id);
    updateBody();
  });
});
$$("button[data-mode]").forEach(button => button.addEventListener("click", () => {
  if (mode === button.dataset.mode) return;
  mode = button.dataset.mode;
  selected = null;
  hovered = null;
  revealed.clear();
  delete detail.dataset.word;
  updateBody();
}));
$$("button[data-filter]").forEach(button => button.addEventListener("click", () => {
  filter = button.dataset.filter;
  hovered = null;
  if (selected && filter !== "all" && bodyWords[selected][5] !== filter) selected = null;
  updateBody();
}));
detail.addEventListener("click", event => {
  const button = event.target.closest("#pronounce");
  if (!button || !detail.dataset.word) return;
  const status = $("#speech-status");
  try {
    window.speechSynthesis.cancel();
    const speech = new SpeechSynthesisUtterance(bodyWords[detail.dataset.word][1]);
    speech.lang = "fr-FR";
    speech.rate = .87;
    const voices = window.speechSynthesis.getVoices();
    const voice = voices.find(v => v.lang.toLowerCase() === "fr-fr") || voices.find(v => v.lang.toLowerCase().startsWith("fr"));
    if (voice) speech.voice = voice;
    status.textContent = "";
    speech.onerror = (error) => {
      if (!["interrupted","canceled"].includes(error.error)) status.textContent = "Prononciation indisponible.";
    };
    window.speechSynthesis.speak(speech);
  } catch { status.textContent = "Prononciation indisponible."; }
});
mobileDiagram.addEventListener("change", updateDiagramNote);
updateBody();

function vocab(target, words, name) {
  $(target).innerHTML = `<div class="vocabulary" aria-label="Vocabulaire : ${name}">${words.map(([fr,zh,en,example,g],i) => {
    const id = `${target.slice(1)}-${i}`;
    return `<div class="vocab-item${example ? "" : " translation-only"} ${g || ""}"><button type="button" class="vocab-button" aria-expanded="false" aria-controls="${id}"><span>${esc(fr)}</span><span class="plus" aria-hidden="true">+</span></button><div id="${id}" class="vocab-content">${tr(zh,en)}${example ? `<em>${esc(example)}</em>` : ""}</div></div>`;
  }).join("")}</div>`;
  $$(".vocab-button", $(target)).forEach(button => button.addEventListener("click", () => {
    const open = button.getAttribute("aria-expanded") !== "true";
    button.setAttribute("aria-expanded", open);
    $(".plus", button).textContent = open ? "−" : "+";
  }));
}
vocab("#pain-vocab", NOTES.pain, "la douleur");
vocab("#well-vocab", NOTES.well, "se sentir bien");
vocab("#sleep-vocab", NOTES.sleep, "le sommeil");

$("#grammar-body").classList.add("grammar-body");
$("#grammar-body").innerHTML = `<div><p class="eyebrow">POINT GRAMMAIRE</p><h3>Avoir mal à <em>+ partie du corps</em></h3></div>
  <table aria-label="La préposition à et les articles"><tbody>${NOTES.grammar.body.map(([rule,form,fr,zh,en]) => `<tr><td>${esc(rule)}</td><td>${esc(form)}</td><td>${esc(fr)}${tr(zh,en)}</td></tr>`).join("")}</tbody></table>`;
$("#grammar-sleep").innerHTML = `<p class="eyebrow">POINT GRAMMAIRE</p><div class="grammar-compare">${NOTES.grammar.sleep.map(([fr,zh,en,example,z,e]) =>
  `<div><h3>${esc(fr)}</h3>${tr(zh,en)}<blockquote>${esc(example)}</blockquote>${tr(z,e)}</div>`
).join("")}</div>`;

function exercise(number, title, content) {
  return `<div class="exercise"><p class="exercise-kicker">EXERCICE ${number}</p><h3>${title}</h3>${content}</div>`;
}
const buttons = `<div class="actions"><button type="button" class="button primary" data-action="check">Vérifier</button><button type="button" class="button" data-action="reveal">Voir les réponses</button><button type="button" class="button" data-action="reset">Réinitialiser</button></div><p class="exercise-status" role="status"></p>`;
const letter = i => String.fromCharCode(97+i);
const normalize = word => word.trim().toLocaleLowerCase("fr").replaceAll("’","'").replace(/\s+/g," ");

$("#pain-exercise").innerHTML = exercise("02", "Complétez les phrases",
  `<p class="exercise-intro">${help(NOTES.ui.painHint)}</p>
  <div class="word-bank" role="group" aria-label="Mots proposés">${NOTES.painBank.map(word => `<button type="button" class="button" data-word="${esc(word)}">${esc(word)}</button>`).join("")}</div>
  <ol class="questions">${NOTES.painQuestions.map(([start,end],i) =>
    `<li class="question"><label for="pain-${i}"><span class="q-letter">${letter(i)}.</span>${esc(start)}<input id="pain-${i}" lang="fr" type="text" autocomplete="off" spellcheck="false" aria-describedby="pain-feedback-${i}" value="${esc(state.pain[i])}">${esc(end)}</label><p class="q-feedback" id="pain-feedback-${i}"></p></li>`
  ).join("")}</ol>${buttons}`
);
$("#sleep-exercise").innerHTML = exercise("04", "Les définitions",
  `<p class="exercise-intro">${help(NOTES.ui.sleepHint)}</p>
  <ol class="questions">${NOTES.definitions.map(([fr,zh,en],i) =>
    `<li class="question"><div class="def-row"><label for="sleep-${i}"><span class="q-letter">${letter(i)}.</span>${esc(fr)}${tr(zh,en)}</label><select id="sleep-${i}" aria-describedby="sleep-feedback-${i}"><option value="">Choisir un mot</option>${NOTES.definitionOptions.map(word => `<option value="${esc(word)}"${state.sleep[i] === word ? " selected" : ""}>${esc(word)}</option>`).join("")}</select></div><p class="q-feedback" id="sleep-feedback-${i}"></p></li>`
  ).join("")}</ol>${buttons}`
);

function wireQuestions(type, answers, explanations) {
  const root = $(`#${type}-exercise`);
  const fields = $$(type === "pain" ? "input" : "select", root);
  const status = $(".exercise-status", root);
  let graded = false, target = Math.max(0, state[type].findIndex(value => !value));
  function feedback(i, display) {
    const field = fields[i], row = field.closest(".question");
    const correct = normalize(field.value) === normalize(answers[i]);
    row.classList.toggle("correct", display && correct);
    row.classList.toggle("incorrect", display && !correct);
    if (display && !correct) field.setAttribute("aria-invalid", "true"); else field.removeAttribute("aria-invalid");
    $(".q-feedback", row).innerHTML = display
      ? (correct ? "Correct." : field.value.trim() ? "À revoir." : "Sans réponse.") + (correct && explanations ? tr(...explanations[i]) : "")
      : "";
    return correct;
  }
  function grade() {
    const count = fields.map((_, i) => feedback(i, true)).filter(Boolean).length;
    status.textContent = `${count} / ${answers.length} bonnes réponses`;
  }
  function edit(i) {
    state[type][i] = fields[i].value;
    save();
    if (graded) grade();
  }
  fields.forEach((field,i) => {
    field.addEventListener("focus", () => { target = i; });
    field.addEventListener(type === "pain" ? "input" : "change", () => edit(i));
    if (type === "pain") field.addEventListener("keydown", event => {
      if (event.key === "Enter") { event.preventDefault(); graded = true; grade(); }
    });
  });
  $$("[data-word]", root).forEach(button => button.addEventListener("click", () => {
    fields[target].value = button.dataset.word;
    edit(target);
    const next = fields.findIndex((field,i) => i > target && !field.value.trim());
    const first = fields.findIndex(field => !field.value.trim());
    fields[next >= 0 ? next : first >= 0 ? first : target].focus();
  }));
  $("[data-action=check]", root).addEventListener("click", () => { graded = true; grade(); });
  $("[data-action=reveal]", root).addEventListener("click", () => {
    answers.forEach((value,i) => { fields[i].value = state[type][i] = value; });
    graded = true;
    grade();
    status.textContent = "Réponses affichées.";
    save();
  });
  $("[data-action=reset]", root).addEventListener("click", () => {
    fields.forEach((field,i) => { field.value = state[type][i] = ""; feedback(i, false); });
    graded = false;
    target = 0;
    status.textContent = "Exercice réinitialisé.";
    save();
  });
}
wireQuestions("pain", NOTES.painQuestions.map(row => row[2]), NOTES.painQuestions.map(row => row.slice(3)));
wireQuestions("sleep", NOTES.definitions.map(row => row[3]));

$("#well-exercise").innerHTML = exercise("03", "Les contraires",
  `<p class="exercise-intro">${help(NOTES.ui.matchHint)}</p><div class="match-stage">
  <svg class="match-lines" aria-hidden="true"></svg>
  <div class="match-side" role="group" aria-label="Mots">${NOTES.antonyms.map(([word],i) => `<button type="button" class="match-button" data-left="${i}">${esc(word)}</button>`).join("")}</div>
  <div class="match-side" role="group" aria-label="Contraires">${NOTES.antonymOrder.map(i => `<button type="button" class="match-button" data-right="${i}">${esc(NOTES.antonyms[i][1])}</button>`).join("")}</div></div>
  <div class="match-translations"></div>
  <div class="actions"><button type="button" class="button" id="match-reset">Réinitialiser</button></div><p class="exercise-status" role="status"></p>`
);
const matchStage = $(".match-stage");
const matchStatus = $(".exercise-status", $("#well-exercise"));
let chosen = null;
function drawMatches() {
  const box = matchStage.getBoundingClientRect();
  $(".match-lines", matchStage).innerHTML = state.matches.map(i => {
    const left = onLeft(i), right = onRight(i);
    const a = left.getBoundingClientRect(), b = right.getBoundingClientRect();
    const x1 = a.right - box.left, x2 = b.left - box.left;
    const y1 = a.top + a.height / 2 - box.top, y2 = b.top + b.height / 2 - box.top;
    const bend = (x1 + x2) / 2;
    return `<path d="M${x1},${y1} C${bend},${y1} ${bend},${y2} ${x2},${y2}"/>`;
  }).join("");
}
function onLeft(i) { return $(`[data-left="${i}"]`, matchStage); }
function onRight(i) { return $(`[data-right="${i}"]`, matchStage); }
function renderMatches() {
  NOTES.antonyms.forEach((row,i) => {
    const left = onLeft(i), right = onRight(i);
    left.setAttribute("aria-pressed", chosen === i);
    const matched = state.matches.includes(i);
    left.disabled = right.disabled = matched;
    if (matched) {
      left.setAttribute("aria-label", `${row[0]}, associé à ${row[1]}`);
      right.setAttribute("aria-label", `${row[1]}, associé à ${row[0]}`);
    } else {
      left.removeAttribute("aria-label");
      right.removeAttribute("aria-label");
    }
  });
  $(".match-translations").innerHTML = state.matches.map(i => `<span>${tr(...NOTES.antonyms[i].slice(2))}</span>`).join("");
  drawMatches();
}
$$("[data-left]", matchStage).forEach(button => button.addEventListener("click", () => {
  const i = Number(button.dataset.left);
  chosen = chosen === i ? null : i;
  matchStatus.textContent = chosen === null ? "" : "Choisissez son contraire.";
  renderMatches();
}));
$$("[data-right]", matchStage).forEach(button => button.addEventListener("click", () => {
  const i = Number(button.dataset.right);
  if (chosen === null) { matchStatus.textContent = "Choisissez d’abord un mot à gauche."; return; }
  if (chosen !== i) { matchStatus.textContent = "Ce n’est pas le bon contraire. Réessayez."; return; }
  state.matches.push(i);
  chosen = null;
  matchStatus.textContent = `${NOTES.antonyms[i][0]} et ${NOTES.antonyms[i][1]} : correct. ${state.matches.length} / 5`;
  save();
  renderMatches();
  const next = $$("[data-left]:not(:disabled)", matchStage)[0];
  (next || $("#match-reset")).focus({preventScroll:true});
}));
$("#match-reset").addEventListener("click", () => {
  chosen = null;
  state.matches = [];
  matchStatus.textContent = "Exercice réinitialisé.";
  save();
  renderMatches();
});
if ("ResizeObserver" in window) new ResizeObserver(drawMatches).observe(matchStage);
else window.addEventListener("resize", drawMatches);
renderMatches();

$("#poses").innerHTML = NOTES.poses.map(([fr,zh,en,example,path,head]) => {
  const [cx,cy] = head.split(" ");
  return `<article class="pose-card"><svg viewBox="0 0 168 91" aria-hidden="true"><path d="M19 83h130" stroke="#dad6cc"/><circle cx="${cx}" cy="${cy}" r="7.5"/><path d="${path}"/></svg>
  <h3>${esc(fr)}</h3>${tr(zh,en)}<blockquote>${esc(example)}</blockquote></article>`;
}).join("");

const exampleButton = id => `<button type="button" class="button" data-example="${id}" aria-expanded="false" aria-controls="${id}">Voir un exemple</button>`;
$("#oral").innerHTML = exercise("05", "Production orale",
  `<p class="exercise-intro">${help(NOTES.oralIntro)}</p><ol class="questions">${NOTES.oral.map(([fr,zh,en,example],i) => `<li class="question practice-row">
  <label for="oral-${i}"><span class="q-letter">${i+1}.</span>${esc(fr)}</label>${tr(zh,en)}
  <textarea rows="2" id="oral-${i}" lang="fr" placeholder="Votre réponse…">${esc(state.oral[i])}</textarea>
  ${exampleButton(`oral-example-${i}`)}<blockquote class="example" id="oral-example-${i}" hidden>${esc(example)}</blockquote></li>`).join("")}</ol>`);
$("#writing").innerHTML = exercise("06", "Production écrite",
  `<p class="exercise-intro">${help(NOTES.writing)}</p><div class="writing-field"><label for="draft">Votre message</label>
  <textarea id="draft" lang="fr" rows="6" placeholder="Bonjour coach, …">${esc(state.draft)}</textarea></div>
  <div class="writing-tools"><div class="actions">${exampleButton("writing-example")}<button class="button" id="copy" type="button">Copier le texte</button></div><span class="word-count" id="word-count"></span></div>
  <p id="copy-status" class="exercise-status" role="status"></p>
  <blockquote class="example" id="writing-example" hidden>${esc(NOTES.writing[3])}</blockquote>`);
$$("[data-example]").forEach(button => button.addEventListener("click", () => {
  const example = document.getElementById(button.dataset.example);
  example.hidden = !example.hidden;
  button.textContent = example.hidden ? "Voir un exemple" : "Masquer l’exemple";
  button.setAttribute("aria-expanded", !example.hidden);
}));
$$("textarea", $("#oral")).forEach((field,i) => field.addEventListener("input", () => { state.oral[i] = field.value; save(); }));
const draft = $("#draft");
const copyStatus = $("#copy-status");
function updateCount() {
  const count = (draft.value.match(/[\p{L}\p{N}]+(?:[’'\-][\p{L}\p{N}]+)*/gu) || []).length;
  $("#word-count").textContent = `${count} mot${count === 1 ? "" : "s"}`;
  $("#copy").disabled = !draft.value.trim();
}
draft.addEventListener("input", () => {
  state.draft = draft.value;
  copyStatus.textContent = "";
  updateCount();
  save();
});
$("#copy").addEventListener("click", async () => {
  const text = draft.value;
  if (!text.trim()) return;
  try {
    await navigator.clipboard.writeText(text);
    copyStatus.textContent = "Texte copié.";
  } catch {
    draft.focus();
    draft.select();
    let copied = false;
    try { copied = document.execCommand("copy"); } catch { /* selection remains available */ }
    copyStatus.textContent = copied ? "Texte copié." : "Texte sélectionné. Utilisez le raccourci de copie.";
  }
});
updateCount();
document.documentElement.dataset.language = state.language;
if (state.language === "fr") {
  $$(".translation-only .vocab-button").forEach(button => { button.disabled = true; });
}

const chapterLinks = $$(".chapter-nav a");
function currentChapter(id) {
  chapterLinks.forEach(link => {
    if (link.hash === "#" + id) link.setAttribute("aria-current","location");
    else link.removeAttribute("aria-current");
  });
}
if (location.hash) currentChapter(location.hash.slice(1));
let scrollPending = false;
function updateChapter() {
  let id = "corps";
  for (const link of chapterLinks) {
    const section = document.getElementById(link.hash.slice(1));
    if (section.getBoundingClientRect().top <= 155) id = section.id;
  }
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) id = "pratique";
  currentChapter(id);
  scrollPending = false;
}
window.addEventListener("scroll", () => {
  if (!scrollPending) { scrollPending = true; requestAnimationFrame(updateChapter); }
}, {passive:true});
