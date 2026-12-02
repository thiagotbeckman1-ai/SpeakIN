import * as store from "../store.js";
import * as be from "../backend.js";
import { icon } from "../icons.js";
import { esc, $, $$, backBar, toast, sheet, loading, langBadge } from "../ui.js";
import { micControl } from "../micui.js";
import { speak, similarity, closeAnswer, sameAnswer } from "../speech.js";
import { langById, LEVELS } from "../data/languages.js";
import { TRACKS, LESSONS, itemIn } from "../data/lessons.js";

const prof = () => store.get().profile;
const say = (text, opts = {}) => speak(text, { lang: prof().accent, rate: store.get().settings.rate * (opts.slow ? 0.7 : 1), gender: opts.gender || "f" });
const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// Lição embutida ou criada pela IA, já no idioma estudado: { id, title, level, words:[{text,reading,br}], phrases:[...] }
export function getLesson(id) {
  const lang = prof().lang;
  const base = LESSONS.find((l) => l.id === id);
  if (base) return { ...base, words: base.words.map((w) => itemIn(w, lang)), phrases: base.phrases.map((w) => itemIn(w, lang)), builtin: true };
  return (store.get().custom || []).find((l) => l.id === id && l.lang === lang) || null;
}

// ---------- Lista de trilhas ----------
export function renderLearn(v) {
  const s = store.get(), p = s.profile, l = langById(p.lang);
  const custom = (s.custom || []).filter((c) => c.lang === p.lang);
  const card = (les) => {
    const done = s.lessons[les.id];
    return `<a class="card tap flat row" href="#/licao/${les.id}" style="color:inherit">
      <div class="iconbtn" style="border:0;background:${done ? "var(--okSoft)" : "var(--prSoft)"};color:${done ? "var(--ok)" : "var(--pr)"}">${icon(done ? "check" : les.icon || "sparkle")}</div>
      <div style="flex:1;min-width:0"><b>${esc(les.title)}</b><div class="mut small">${les.level} · ${les.words.length} palavras · ${les.phrases.length} frases${done ? ` · melhor ${done.best}%` : ""}</div></div>
      ${icon("next")}
    </a>`;
  };
  v.innerHTML = `
    <div class="topbar"><div><span class="eyebrow">${langBadge(p.lang)} ${esc(l.name)} · ${esc(l.accents.find((a) => a.code === p.accent)?.name || "")}</span><h1 class="serif" style="font-size:30px;margin-top:6px">Aprender</h1></div>
      <a class="btn ghost sm" href="#/perfil">Trocar idioma</a></div>
    <p class="mut" style="margin-top:-6px">Cada lição segue o ciclo: <b>vocabulário → exercícios → conversa na cena → revisão</b>.</p>
    ${TRACKS.map((t) => `<div class="section"><h2>${esc(t.name)}</h2><span class="mut small">${esc(t.desc)}</span></div>
      <div class="grid2">${LESSONS.filter((x) => x.track === t.id).map(card).join("")}</div>`).join("")}
    <div class="section"><h2>Lições sob medida</h2><span class="mut small">Criadas pela IA para o seu tema</span></div>
    <div class="grid2">
      ${custom.map(card).join("")}
      <button class="card tap flat row" id="newLesson" style="text-align:left;border-style:dashed;cursor:pointer">
        <div class="iconbtn" style="border:0;background:var(--goldSoft);color:var(--gold)">${icon("sparkle")}</div>
        <div style="flex:1"><b>Criar lição com IA</b><div class="mut small">Ex.: futebol, vinhos, consulta médica, pitch para investidores</div></div>
      </button>
    </div>`;
  $("#newLesson", v).onclick = () => newLessonSheet();
}

function newLessonSheet() {
  const { el, close } = sheet(`<div class="col">
    <h2 class="serif" style="font-size:24px">Nova lição sob medida</h2>
    <p class="mut small" style="margin:0">Diga o tema. A IA monta vocabulário e frases no seu nível de ${esc(langById(prof().lang).name.toLowerCase())}.</p>
    <label class="field">Tema<input class="input" id="topic" maxlength="80" placeholder="Ex.: fazer check-in em um Airbnb"></label>
    <p class="err" id="er"></p>
    <div class="row"><button class="btn ghost" data-close>Cancelar</button><button class="btn pr" id="go" style="flex:1">${icon("sparkle", 17)} Criar lição</button></div>
  </div>`);
  $("#go", el).onclick = async () => {
    const topic = $("#topic", el).value.trim();
    if (topic.length < 3) { $("#er", el).textContent = "Escreva o tema da lição."; return; }
    $("#go", el).disabled = true; $("#go", el).innerHTML = `<div class="spinner" style="width:18px;height:18px;border-width:2px"></div> Criando…`;
    try {
      const p = prof();
      const r = await be.ai("lesson", { topic, lang: p.lang, accent: p.accent, level: p.level });
      const les = { id: "c" + Date.now().toString(36), lang: p.lang, title: r.title || topic, level: p.level, icon: "sparkle", words: r.words || [], phrases: r.phrases || [], scene: r.scene || "" };
      store.set((s) => { s.custom = [...(s.custom || []), les]; });
      close(); location.hash = "#/licao/" + les.id;
    } catch (e) {
      $("#go", el).disabled = false; $("#go", el).innerHTML = `${icon("sparkle", 17)} Criar lição`;
      $("#er", el).textContent = e.message === "demo" ? "Criar lições com IA precisa da conta ativada (modo demonstração neste aparelho)." : e.message;
    }
  };
}

// ---------- Uma lição ----------
export function renderLesson(v, id) {
  const les = getLesson(id);
  if (!les) { v.innerHTML = backBar("Lição", "#/aprender") + `<p class="mut">Lição não encontrada para este idioma.</p>`; return; }
  const p = prof();
  // as palavras entram na revisão espaçada ao abrir a lição
  [...les.words, ...les.phrases].forEach((w) => store.addCard(p.lang, w.text, w.br, w.reading));
  const item = (w, i, kind) => `<div class="card flat row" style="align-items:flex-start">
      <div style="flex:1;min-width:0">
        <div style="font-size:${kind === "w" ? 19 : 16.5}px;font-weight:700">${esc(w.text)}</div>
        ${w.reading ? `<div class="mut small">${esc(w.reading)}</div>` : ""}
        <div class="mut">${esc(w.br)}</div>
      </div>
      <button class="iconbtn" data-say="${kind}${i}" aria-label="Ouvir">${icon("speaker", 18)}</button>
      <button class="iconbtn" data-try="${kind}${i}" aria-label="Falar">${icon("mic", 18)}</button>
    </div>`;
  const scene = les.builtin ? les.id : "";
  v.innerHTML = `${backBar(les.title, "#/aprender", `<span class="tag">${les.level}</span>`)}
    <div class="notice">${icon("speaker", 18)}<span>Toque em <b>ouvir</b> para escutar a pronúncia ${esc(langById(p.lang).accents.find((a) => a.code === p.accent)?.name.toLowerCase() || "")} e em <b>falar</b> para conferir a sua.</span></div>
    <div class="section"><h2>Vocabulário</h2></div>
    <div class="col">${les.words.map((w, i) => item(w, i, "w")).join("")}</div>
    <div class="section"><h2>Frases úteis</h2></div>
    <div class="col">${les.phrases.map((w, i) => item(w, i, "p")).join("")}</div>
    <div class="card" style="margin-top:22px;display:flex;flex-direction:column;gap:10px">
      <a class="btn pr block" href="#/praticar/${les.id}">${icon("target", 18)} Fazer os exercícios</a>
      ${scene ? `<a class="btn ghost block" href="#/chat/lucas/${scene}">${icon("chat", 18)} Praticar a cena em conversa</a>` : ""}
    </div>`;
  const pick = (k) => (k[0] === "w" ? les.words : les.phrases)[+k.slice(1)];
  $$("[data-say]", v).forEach((b) => (b.onclick = () => say(pick(b.dataset.say).text)));
  $$("[data-try]", v).forEach((b) => (b.onclick = () => pronounceSheet(pick(b.dataset.try))));
}

export function pronounceSheet(w) {
  const p = prof();
  let mc;
  const { el } = sheet(`<div class="col" style="text-align:center;align-items:center">
    <span class="eyebrow">Fale em voz alta</span>
    <div class="serif" style="font-size:28px">${esc(w.text)}</div>
    ${w.reading ? `<div class="mut">${esc(w.reading)}</div>` : ""}
    <div class="row"><button class="btn soft sm" id="hear">${icon("speaker", 16)} Ouvir</button><button class="btn soft sm" id="slow">${icon("speaker", 16)} Devagar</button></div>
    <div id="mic" style="width:100%"></div>
    <div id="res" class="col" style="width:100%"></div>
    <button class="btn ghost" data-close>Fechar</button>
  </div>`, { onClose: () => mc && mc.stop() });
  $("#hear", el).onclick = () => say(w.text);
  $("#slow", el).onclick = () => say(w.text, { slow: true });
  mc = micControl($("#mic", el), {
    lang: p.accent, idleLabel: "Toque e fale", recLabel: "Toque para conferir",
    onText: (t) => ($("#res", el).innerHTML = `<p class="mut">${esc(t)}</p>`),
    onDone: (t) => { $("#res", el).innerHTML = scoreHtml(w.text, t); },
  });
}

function scoreHtml(target, said) {
  const lang = prof().lang, r = similarity(target, said, lang);
  const msg = r.score >= 85 ? "Excelente pronúncia!" : r.score >= 65 ? "Muito bom! Ajuste as partes em vermelho." : "Vamos de novo, devagar. Ouça e repita.";
  return `<div class="card flat" style="text-align:left">
    <div class="row between"><b>${msg}</b><span class="tag ${r.score >= 65 ? "pr" : "gold"}">${r.score}%</span></div>
    <div class="saidwords" style="margin-top:8px">${r.words.map((x) => `<span class="${x.ok ? "y" : "n"}">${esc(x.w)}</span>`).join("")}</div>
    <div class="mut small" style="margin-top:6px">O navegador entendeu: “${esc(said)}”</div>
  </div>`;
}

// ---------- Ciclo de exercícios ----------
function buildExercises(les) {
  const W = les.words, P = les.phrases, pool = [...W, ...P];
  const opts = (right, from, key) => shuffle([right, ...shuffle(from.filter((x) => x !== right)).slice(0, 3)]).map((x) => x[key]);
  const ex = [];
  const ct = (w) => ex.push({ t: "choose", q: "Qual é o significado?", show: w.text, reading: w.reading, audio: w.text, answer: w.br, options: opts(w, W.length >= 4 ? W : pool, "br"), item: w });
  const cg = (w) => ex.push({ t: "choose", q: "Como se diz?", show: w.br, answer: w.text, options: opts(w, W.length >= 4 ? W : pool, "text"), item: w, speakAnswer: true });
  const li = (w, from) => ex.push({ t: "listen", q: "Ouça e escolha o que foi dito", audio: w.text, answer: w.text, options: opts(w, from, "text"), item: w });
  const wr = (w) => ex.push({ t: "write", q: "Escreva no idioma que você está aprendendo", show: w.br, answer: w.text, alt: w.reading, item: w });
  const bu = (w) => {
    const cjk = ["ja", "zh"].includes(prof().lang);
    const toks = cjk && w.reading ? w.reading.replace(/[.,!?？。！、]/g, "").split(/\s+/) : w.text.replace(/[¿¡]/g, "").replace(/[.,!?？。！]+$/, "").split(/\s+/);
    if (toks.length < 2) return;
    ex.push({ t: "build", q: cjk ? "Monte a frase (leitura)" : "Monte a frase", show: w.br, tokens: toks, answer: toks.join(" "), item: w });
  };
  const sp = (w) => ex.push({ t: "speak", q: "Fale em voz alta", show: w.text, reading: w.reading, br: w.br, item: w });
  const w = (i) => W[i % W.length], p = (i) => P[i % P.length];
  if (W.length) { ct(w(0)); ct(w(1)); li(w(2), W); cg(w(3)); wr(w(4)); }
  if (P.length) { bu(p(0)); sp(p(0)); }
  if (W.length) { li(w(5), W); sp(w(1)); }
  if (P.length > 1) { bu(p(1)); li(p(1), P.length >= 2 ? P : pool); }
  if (P.length > 2) { sp(p(2)); }
  if (W.length) wr(w(2));
  return ex;
}

export function renderPractice(v, id) {
  const les = getLesson(id);
  if (!les) { location.hash = "#/aprender"; return; }
  const p = prof();
  const queue = buildExercises(les), total = queue.length;
  let i = 0, right = 0, answered = 0, mc = null, retried = new Set();

  const finish = () => {
    const acc = Math.round((right / Math.max(1, answered)) * 100);
    const gained = right * store.XP.correct + store.XP.lesson;
    store.set((s) => { const o = s.lessons[id] || { done: 0, best: 0 }; s.lessons[id] = { done: o.done + 1, best: Math.max(o.best, acc) }; s.stats.answers += answered; s.stats.correct += right; });
    store.addXp(gained, "lesson");
    v.innerHTML = `<div class="col" style="align-items:center;text-align:center;padding-top:40px;gap:16px">
      <div class="ring" style="--p:${acc};width:120px;height:120px"><span style="width:100px;height:100px;font-size:26px">${acc}%</span></div>
      <h1 class="serif" style="font-size:30px">${acc >= 80 ? "Mandou muito bem!" : acc >= 50 ? "Bom treino!" : "Treino é isso: repetir."}</h1>
      <p class="mut">+${gained} XP · ${right} de ${answered} certas. As palavras desta lição já estão na sua revisão.</p>
      <div class="col" style="width:100%;max-width:380px">
        ${les.builtin ? `<a class="btn pr block" href="#/chat/lucas/${les.id}">${icon("chat", 18)} Agora use na conversa</a>` : ""}
        <a class="btn ghost block" href="#/praticar/${id}">${icon("refresh", 18)} Refazer exercícios</a>
        <a class="btn ghost block" href="#/aprender">Voltar às lições</a>
      </div></div>`;
  };

  const step = () => {
    if (mc) { mc.stop(); mc = null; }
    if (i >= queue.length) return finish();
    const e = queue[i], pct = Math.round((Math.min(i, total) / total) * 100);
    v.innerHTML = `<div class="row" style="margin-bottom:22px">
        <a class="iconbtn" href="#/licao/${id}" aria-label="Sair">${icon("x")}</a>
        <div class="bar" style="flex:1"><i style="width:${pct}%"></i></div>
        <span class="mut small">${Math.min(i + 1, total)}/${total}</span>
      </div>
      <div class="ex">
        <span class="eyebrow">${esc(e.q)}</span>
        <div id="body" class="col" style="gap:14px"></div>
        <div id="fb"></div>
      </div>`;
    const body = $("#body", v);
    const done = (ok, extra = "") => {
      answered++; if (ok) right++;
      else if (!retried.has(i)) { retried.add(queue.length); queue.push(e); }
      if (ok && e.t === "speak") store.stat("spoken");
      if (e.item) store.addCard(p.lang, e.item.text, e.item.br, e.item.reading);
      if (ok && (e.speakAnswer || e.t === "listen")) say(e.answer);
      $("#fb", v).innerHTML = `<div class="feedback ${ok ? "ok" : "bad"}">
        <b class="${ok ? "okc" : "err"}" style="font-size:17px">${ok ? "Correto!" : "Quase."}</b>
        ${!ok ? `<div>Resposta: <b>${esc(e.answer)}</b>${e.item?.reading ? ` <span class="mut">(${esc(e.item.reading)})</span>` : ""}</div>` : ""}${extra}
        <button class="btn ${ok ? "pr" : ""} block" id="next">Continuar</button></div>`;
      $$("button, input", body).forEach((b) => (b.disabled = true));
      $("#next", v).focus();
      $("#next", v).onclick = () => { i++; step(); };
    };

    if (e.t === "choose" || e.t === "listen") {
      body.innerHTML = `${e.t === "listen"
        ? `<div class="row" style="justify-content:center;gap:14px;padding:10px 0"><button class="btn pr" id="play">${icon("speaker", 20)} Ouvir</button><button class="btn ghost" id="slow">Devagar</button></div>`
        : `<div class="row"><div class="big">${esc(e.show)}</div>${e.audio ? `<button class="iconbtn" id="play">${icon("speaker", 18)}</button>` : ""}</div>${e.reading ? `<div class="mut">${esc(e.reading)}</div>` : ""}`}
        <div class="opts" style="margin-top:14px">${e.options.map((o, k) => `<button class="opt" data-o="${esc(o)}"><kbd>${k + 1}</kbd>${esc(o)}</button>`).join("")}</div>`;
      const play = $("#play", body); if (play) play.onclick = () => say(e.audio);
      const slow = $("#slow", body); if (slow) slow.onclick = () => say(e.audio, { slow: true });
      if (e.t === "listen") setTimeout(() => say(e.audio), 300);
      $$(".opt", body).forEach((b) => (b.onclick = () => {
        const ok = b.dataset.o === e.answer;
        b.classList.add(ok ? "ok" : "bad");
        if (!ok) $$(".opt", body).find((x) => x.dataset.o === e.answer)?.classList.add("ok");
        done(ok);
      }));
    } else if (e.t === "write") {
      body.innerHTML = `<div class="big">${esc(e.show)}</div>
        <input class="input" id="ans" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Digite aqui" style="font-size:18px;padding:15px">
        ${["ja", "zh"].includes(p.lang) ? `<p class="mut small" style="margin:0">Pode escrever em ${p.lang === "ja" ? "japonês ou romaji" : "caracteres ou pinyin (sem tons)"}.</p>` : ""}
        <button class="btn pr block" id="check">Conferir</button>`;
      const input = $("#ans", body); input.focus();
      const check = () => {
        const a = input.value.trim(); if (!a) return;
        const ok = closeAnswer(a, e.answer) || (e.alt && closeAnswer(a, e.alt));
        done(ok, ok && !sameAnswer(a, e.answer) ? `<div class="small">Forma exata: <b>${esc(e.answer)}</b></div>` : "");
      };
      $("#check", body).onclick = check;
      input.onkeydown = (k) => { if (k.key === "Enter") check(); };
    } else if (e.t === "build") {
      const pool = shuffle(e.tokens.map((t, k) => ({ t, k })));
      const chosen = [];
      body.innerHTML = `<div class="prompt">${esc(e.show)}</div><div class="bank answer" id="ansb"></div><div class="bank" id="pool"></div><button class="btn pr block" id="check" disabled>Conferir</button>`;
      const draw = () => {
        $("#ansb", body).innerHTML = chosen.map((x, k) => `<button class="tok" data-a="${k}">${esc(x.t)}</button>`).join("");
        $("#pool", body).innerHTML = pool.map((x, k) => (chosen.includes(x) ? "" : `<button class="tok" data-p="${k}">${esc(x.t)}</button>`)).join("");
        $$("[data-a]", body).forEach((b) => (b.onclick = () => { chosen.splice(+b.dataset.a, 1); draw(); }));
        $$("[data-p]", body).forEach((b) => (b.onclick = () => { chosen.push(pool[+b.dataset.p]); draw(); }));
        $("#check", body).disabled = chosen.length !== e.tokens.length;
      };
      draw();
      $("#check", body).onclick = () => done(sameAnswer(chosen.map((x) => x.t).join(" "), e.answer), `<div class="small">${esc(e.item.text)}</div>`);
    } else if (e.t === "speak") {
      body.innerHTML = `<div class="card flat col" style="align-items:center;text-align:center">
          <div class="big">${esc(e.show)}</div>${e.reading ? `<div class="mut">${esc(e.reading)}</div>` : ""}<div class="mut">${esc(e.br)}</div>
          <div class="row"><button class="btn soft sm" id="hear">${icon("speaker", 16)} Ouvir</button><button class="btn soft sm" id="slow">Devagar</button></div>
        </div>
        <p class="mut small" id="live" style="text-align:center;min-height:20px"></p>
        <div id="mic"></div>
        <button class="btn ghost sm" id="skip" style="align-self:center">Não posso falar agora</button>`;
      $("#hear", body).onclick = () => say(e.show);
      $("#slow", body).onclick = () => say(e.show, { slow: true });
      $("#skip", body).onclick = () => { if (mc) mc.stop(); i++; step(); };
      mc = micControl($("#mic", body), {
        lang: p.accent, idleLabel: "Toque e fale", recLabel: "Toque para conferir",
        onText: (t) => ($("#live", body).textContent = t),
        onDone: (t) => { const r = similarity(e.show, t, p.lang); done(r.score >= 65, scoreHtml(e.show, t)); },
      });
    }
  };
  step();
  return () => mc && mc.stop();
}

// ---------- Revisão espaçada ----------
export function renderReview(v) {
  const p = prof();
  const cards = store.dueCards(p.lang), all = store.allCards(p.lang);
  if (!cards.length) {
    const boxes = [1, 2, 3, 4, 5].map((b) => all.filter((c) => c.box === b).length);
    v.innerHTML = `<div class="topbar"><h1 class="serif" style="font-size:30px">Revisar</h1></div>
      <div class="card col" style="align-items:center;text-align:center;padding:36px 20px">
        <div class="iconbtn" style="width:56px;height:56px;border:0;background:var(--okSoft);color:var(--ok)">${icon("check", 26)}</div>
        <h2>${all.length ? "Tudo revisado por hoje." : "Nada para revisar ainda."}</h2>
        <p class="mut">${all.length ? "Volte amanhã: as palavras reaparecem no momento certo para você não esquecer." : "Abra uma lição ou salve palavras nas conversas. Elas aparecem aqui."}</p>
        <a class="btn pr" href="#/aprender">Ir para as lições</a>
      </div>
      ${all.length ? `<div class="section"><h2>Sua memória</h2><span class="mut small">${all.length} palavras e frases</span></div>
      <div class="card flat col">${["Novas", "Aprendendo", "Fixando", "Quase lá", "Dominadas"].map((n, k) => `<div class="row"><span style="width:110px" class="small">${n}</span><div class="bar" style="flex:1"><i style="width:${Math.round((boxes[k] / all.length) * 100)}%"></i></div><b class="small" style="width:30px;text-align:right">${boxes[k]}</b></div>`).join("")}</div>` : ""}`;
    return;
  }
  const deck = shuffle(cards).slice(0, 20);
  let i = 0, ok = 0;
  const next = () => {
    if (i >= deck.length) {
      store.addXp(ok * store.XP.review + 5, "review");
      v.innerHTML = `<div class="col" style="align-items:center;text-align:center;padding-top:50px"><h1 class="serif" style="font-size:30px">Revisão concluída</h1><p class="mut">${ok} de ${deck.length} lembradas. A próxima rodada vem no tempo certo.</p><a class="btn pr" href="#/inicio">Voltar ao início</a></div>`;
      return;
    }
    const c = deck[i];
    v.innerHTML = `<div class="row" style="margin-bottom:22px"><a class="iconbtn" href="#/inicio">${icon("x")}</a><div class="bar" style="flex:1"><i style="width:${Math.round((i / deck.length) * 100)}%"></i></div><span class="mut small">${i + 1}/${deck.length}</span></div>
      <p class="mut small" style="text-align:center">Lembra o significado? Toque no cartão para virar.</p>
      <div class="flash card" id="fc"><div class="inner">
        <div class="face"><div class="serif" style="font-size:32px">${esc(c.text)}</div>${c.reading ? `<div class="mut">${esc(c.reading)}</div>` : ""}</div>
        <div class="face back"><div class="serif" style="font-size:28px">${esc(c.br)}</div><div class="mut">${esc(c.text)}</div></div>
      </div></div>
      <div class="row" style="justify-content:center;margin:14px 0"><button class="btn soft sm" id="hear">${icon("speaker", 16)} Ouvir</button></div>
      <div class="row" id="grade" style="gap:10px;visibility:hidden"><button class="btn ghost" style="flex:1" id="no">${icon("refresh", 17)} Errei</button><button class="btn pr" style="flex:1" id="yes">${icon("check", 17)} Lembrei</button></div>`;
    say(c.text);
    $("#hear", v).onclick = (e) => { e.stopPropagation(); say(c.text); };
    $("#fc", v).onclick = () => { $("#fc", v).classList.toggle("flip"); $("#grade", v).style.visibility = "visible"; };
    $("#yes", v).onclick = () => { store.gradeCard(c.k, true); ok++; i++; next(); };
    $("#no", v).onclick = () => { store.gradeCard(c.k, false); i++; next(); };
  };
  next();
}
