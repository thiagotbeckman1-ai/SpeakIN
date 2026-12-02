import * as store from "../store.js";
import * as be from "../backend.js";
import { icon } from "../icons.js";
import { esc, $, $$, avatar, toast, sheet, backBar, loading, langBadge } from "../ui.js";
import { micControl } from "../micui.js";
import { speak, stopSpeaking } from "../speech.js";
import { LANGUAGES, PT_BR, langById } from "../data/languages.js";
import { TUTORS, HISTORICAL, personaById } from "../data/personas.js";
import { lessonById } from "../data/lessons.js";
import { demoGreeting, demoReply } from "../demo.js";

const prof = () => store.get().profile;

// ---------- Lista ----------
export function renderTalk(v) {
  const tab = new URLSearchParams(location.hash.split("?")[1] || "").get("t") === "historicos" ? "h" : "t";
  const s = store.get();
  const talked = (id) => Object.keys(s.chats).some((k) => k.startsWith(id + "|") && s.chats[k].length > 1);
  const tutorCard = (t) => `<a class="card tap row" href="${t.special === "interview" ? "#/entrevista" : "#/chat/" + t.id}" style="color:inherit;align-items:flex-start">
      ${avatar(t)}
      <div style="flex:1;min-width:0">
        <div class="row between"><b>${esc(t.name)}</b>${t.special ? `<span class="tag gold">Entrevistadora</span>` : talked(t.id) ? `<span class="tag">em andamento</span>` : ""}</div>
        <div class="small" style="color:var(--pr);font-weight:600">${esc(t.title)}</div>
        <div class="mut small" style="margin-top:4px">${esc(t.bio)}</div>
      </div></a>`;
  const histCard = (h) => `<a class="card tap col" href="#/chat/${h.id}" style="color:inherit;gap:10px">
      <div class="row">${avatar(h)}<div style="min-width:0"><b style="display:block;line-height:1.25">${esc(h.name)}</b><span class="mut tiny">${esc(h.years)}</span></div></div>
      <div class="small" style="font-weight:600">${esc(h.title)} · <span class="mut">${esc(h.place)}</span></div>
      <div class="mut small">${esc(h.bio)}</div>
      <div class="row wrap" style="gap:5px">${h.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>
    </a>`;
  v.innerHTML = `
    <div class="topbar"><h1 class="serif" style="font-size:30px">Conversar</h1><span class="mut small">${langBadge(prof().lang)} ${esc(langById(prof().lang).name)}</span></div>
    <div class="row" style="margin-bottom:16px">
      <a class="chip ${tab === "t" ? "on" : ""}" href="#/conversar">Tutores especialistas</a>
      <a class="chip ${tab === "h" ? "on" : ""}" href="#/conversar?t=historicos">Personagens históricos</a>
    </div>
    ${tab === "t"
      ? `<p class="mut" style="margin-top:0">Cada tutor domina um tema. Fale pelo microfone ou digite: eles corrigem com carinho, traduzem e sugerem palavras novas.</p><div class="grid2">${TUTORS.map(tutorCard).join("")}</div>`
      : `<p class="mut" style="margin-top:0">Converse sobre qualquer assunto com quem fez história. Cada um responde com a personalidade e o contexto da sua época: pergunte ao Einstein o que ele acha da IA e veja a reação de quem nunca viu um computador.</p><div class="grid2">${HISTORICAL.map(histCard).join("")}</div>`}
  `;
}

// ---------- Chat ----------
const chatKey = (pid, lang, scene) => `${pid}|${lang}|${scene || ""}`;

export function renderChat(v, pid, scene) {
  const persona = personaById(pid);
  if (!persona) { location.hash = "#/conversar"; return; }
  const s = store.get(), p = s.profile;
  const interview = pid === "victoria" && scene === "entrevista" ? s.interviewCfg : null;
  if (pid === "victoria" && !interview) { location.hash = "#/entrevista"; return; }
  const lang = interview ? interview.lang : p.lang;
  const accent = interview ? interview.accent : p.accent;
  const key = chatKey(pid, lang, scene);
  const lesson = scene && scene !== "entrevista" ? lessonById(scene) : null;
  const msgs = () => store.get().chats[key] || [];
  let busy = false, mc = null, demoShown = false, sending = 0;

  const subtitle = interview ? `Entrevista · ${esc(interview.company || "empresa")} · ${esc(interview.role || "vaga")}`
    : lesson ? `Cena: ${esc(lesson.title)}` : persona.kind === "historical" ? `${esc(persona.title)} · ${esc(persona.years)}` : esc(persona.title);

  v.innerHTML = `<div class="chat">
    <div class="chat-head">
      <a class="iconbtn" href="${interview ? "#/entrevista" : "#/conversar" + (persona.kind === "historical" ? "?t=historicos" : "")}" aria-label="Voltar">${icon("back")}</a>
      ${avatar(persona, "sm")}
      <div class="who"><b>${esc(persona.name)}</b><span>${subtitle}</span></div>
      ${interview ? `<button class="btn soft sm" id="finish">${icon("trophy", 16)} Avaliar</button>` : ""}
      <button class="iconbtn" id="more" aria-label="Opções">${icon("settings", 18)}</button>
    </div>
    <div class="msgs" id="msgs"></div>
    <div class="composer">
      <div class="line">
        <textarea id="txt" rows="1" placeholder="Escreva em ${esc(langById(lang).name.replace(/ \(.*/, "").toLowerCase())}…"></textarea>
        <button class="sendbtn" id="send" aria-label="Enviar">${icon("send", 19, 2.2)}</button>
      </div>
      <div id="mic"></div>
    </div>
  </div>`;

  const box = $("#msgs", v), txt = $("#txt", v);
  const showTr = () => store.get().settings.translation;
  const voice = (text) => speak(text, { lang: accent, gender: persona.gender, rate: store.get().settings.rate, pitch: persona.kind === "historical" && persona.gender === "m" ? 0.92 : 1 });

  const msgHtml = (m, idx) => {
    if (m.role === "me") return `<div class="msg me"><div class="bub">${esc(m.text)}</div>${m.corr ? corrHtml(m.corr) : ""}</div>`;
    return `<div class="msg ai">
      <div class="bub">${esc(m.text)}</div>
      ${m.tr ? `<div class="tr ${showTr() ? "" : "hidden"}" data-tr="${idx}">${esc(m.tr)}</div>` : ""}
      ${m.tip ? `<div class="notice small">${icon("sparkle", 16)}<span>${esc(m.tip)}</span></div>` : ""}
      ${m.words && m.words.length ? `<div class="words">${m.words.map((w, k) => `<button data-w="${idx}:${k}" class="${store.get().srs[lang + "|" + String(w.word).toLowerCase()] ? "saved" : ""}">+ ${esc(w.word)} · ${esc(w.translation)}</button>`).join("")}</div>` : ""}
      <div class="tools">
        <button data-play="${idx}">${icon("speaker", 15)} Ouvir</button>
        <button data-slow="${idx}">Devagar</button>
        ${m.tr ? `<button data-toggle="${idx}">${icon("translate", 15)} Tradução</button>` : ""}
      </div></div>`;
  };
  const corrHtml = (c) => `<div class="corr">${icon("check", 14)} <b>Melhor assim:</b> ${esc(c.corrected)}${c.explanation ? `<div class="mut small" style="margin-top:4px">${esc(c.explanation)}</div>` : ""}</div>`;

  const draw = (scroll = true) => {
    const list = msgs();
    box.innerHTML = (demoShown || !be.user() ? `<div class="notice small">${icon("sparkle", 16)}<span><b>Modo demonstração.</b> As respostas são exemplos. Com a conta ativada, ${esc(persona.name.split(" ")[0])} responde de verdade, em qualquer idioma.</span></div>` : "")
      + (interview ? `<div class="notice small">${icon("briefcase", 16)}<span>Entrevista em <b>${esc(langById(lang).name)}</b>, ${esc(interview.type)}, ${interview.questions} perguntas. Responda como na entrevista real. Quando terminar, toque em <b>Avaliar</b>.</span></div>` : "")
      + list.map(msgHtml).join("")
      + (busy ? `<div class="msg ai"><div class="bub typing"><i></i><i></i><i></i></div></div>` : "");
    $$("[data-play]", box).forEach((b) => (b.onclick = () => voice(list[+b.dataset.play].text)));
    $$("[data-slow]", box).forEach((b) => (b.onclick = () => speak(list[+b.dataset.slow].text, { lang: accent, gender: persona.gender, rate: 0.7 })));
    $$("[data-toggle]", box).forEach((b) => (b.onclick = () => $(`[data-tr="${b.dataset.toggle}"]`, box)?.classList.toggle("hidden")));
    $$("[data-w]", box).forEach((b) => (b.onclick = () => {
      const [mi, wi] = b.dataset.w.split(":").map(Number), w = list[mi].words[wi];
      store.addCard(lang, w.word, w.translation); b.classList.add("saved"); toast("Salva na revisão", "", "cards");
    }));
    if (scroll) box.scrollTop = box.scrollHeight;
  };

  const payload = (history, max = 24) => ({
    persona: pid, scene: lesson ? scene : null, lang, accent, level: p.level,
    student: { name: p.name, goals: p.goals },
    interview: interview || null,
    messages: history.slice(-max).map((m) => ({ role: m.role === "me" ? "user" : "assistant", content: m.text.slice(0, 1500) })),
  });

  const ask = async (history) => {
    const my = ++sending;
    busy = true; draw();
    let r;
    try { r = await be.ai("chat", payload(history)); }
    catch (e) {
      if (e.message !== "demo") { busy = false; draw(); toast(e.message, "", "x"); return; }
      demoShown = true;
      const n = history.filter((m) => m.role === "me").length;
      r = history.length ? demoReply(persona, lang, history[history.length - 1].text, n) : demoGreeting(persona, lang);
      await new Promise((ok) => setTimeout(ok, 700));
    }
    if (my !== sending) return;
    busy = false;
    store.set((st) => {
      const list = st.chats[key] || (st.chats[key] = []);
      const last = list[list.length - 1];
      if (r.correction && r.correction.corrected && last && last.role === "me") last.corr = r.correction;
      list.push({ role: "ai", text: r.reply || "…", tr: r.translation || "", tip: r.tip || "", words: (r.new_words || []).slice(0, 4), done: !!r.interview_done });
      if (list.length > 120) list.splice(0, list.length - 120);
    }, { silent: true });
    draw();
    if (store.get().settings.autoSpeak) voice(r.reply);
    if (r.interview_done) offerReport();
  };

  const send = (text) => {
    text = (text || txt.value).trim();
    if (!text || busy) return;
    stopSpeaking();
    txt.value = ""; txt.style.height = "";
    store.set((st) => { (st.chats[key] || (st.chats[key] = [])).push({ role: "me", text }); }, { silent: true });
    store.stat("messages");
    store.notePersona(pid, persona.kind === "historical");
    store.addXp(store.XP.message, "message");
    ask(msgs());
  };

  const offerReport = () => {
    if ($("#reportCta", v)) return;
    const d = document.createElement("div");
    d.id = "reportCta"; d.className = "card"; d.style.margin = "4px 0";
    d.innerHTML = `<div class="row between wrap"><b>Entrevista concluída.</b><button class="btn pr sm">${icon("trophy", 16)} Ver minha avaliação</button></div>`;
    d.querySelector("button").onclick = makeReport;
    box.appendChild(d); box.scrollTop = box.scrollHeight;
  };

  const makeReport = async () => {
    const list = msgs();
    if (list.filter((m) => m.role === "me").length < 2) { toast("Responda pelo menos 2 perguntas antes da avaliação.", "", "x"); return; }
    const { el, close } = sheet(loading("Victoria está avaliando suas respostas…"));
    try {
      const report = await be.ai("report", payload(list, 80));
      store.set((st) => { st.interviews.unshift({ at: new Date().toISOString(), cfg: interview, report }); });
      store.addXp(store.XP.interview, "interview");
      close(); location.hash = "#/relatorio/0";
    } catch (e) {
      el.innerHTML = `<div class="col"><h2>Não foi possível avaliar</h2><p class="mut">${e.message === "demo" ? "A avaliação com nota precisa da conta ativada (modo demonstração neste aparelho)." : esc(e.message)}</p><button class="btn" data-close>Fechar</button></div>`;
    }
  };

  $("#send", v).onclick = () => send();
  txt.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } });
  txt.addEventListener("input", () => { txt.style.height = "auto"; txt.style.height = Math.min(140, txt.scrollHeight) + "px"; });
  if ($("#finish", v)) $("#finish", v).onclick = makeReport;
  $("#more", v).onclick = () => {
    const st = store.get().settings;
    const { el, close } = sheet(`<div class="col">
      <div class="row">${avatar(persona, "lg")}<div><h2 class="serif" style="font-size:24px">${esc(persona.name)}</h2><div class="mut small">${esc(persona.kind === "historical" ? persona.title + " · " + persona.years + " · " + persona.place : persona.title)}</div></div></div>
      <p class="mut" style="margin:0">${esc(persona.bio)}</p>
      <div class="hr"></div>
      <label class="row between"><span>Mostrar tradução</span><input type="checkbox" id="o1" ${st.translation ? "checked" : ""}></label>
      <label class="row between"><span>Ler respostas em voz alta</span><input type="checkbox" id="o2" ${st.autoSpeak ? "checked" : ""}></label>
      <label class="row between"><span>Enviar ao parar o microfone</span><input type="checkbox" id="o3" ${st.autoSend ? "checked" : ""}></label>
      <button class="btn ghost" id="reset">${icon("refresh", 17)} Recomeçar conversa</button>
      <button class="btn" data-close>Pronto</button></div>`);
    const save = () => store.set((s2) => { s2.settings.translation = $("#o1", el).checked; s2.settings.autoSpeak = $("#o2", el).checked; s2.settings.autoSend = $("#o3", el).checked; }, { silent: true });
    $$("input", el).forEach((i) => (i.onchange = () => { save(); draw(false); }));
    $("#reset", el).onclick = () => { store.set((s2) => { delete s2.chats[key]; }, { silent: true }); close(); sending++; busy = false; draw(); ask([]); };
  };

  mc = micControl($("#mic", v), {
    lang: accent, idleLabel: "Toque para falar", recLabel: "Toque para enviar",
    onText: (t) => { txt.value = t; },
    onDone: (t) => { txt.value = t; if (store.get().settings.autoSend) send(t); },
  });

  draw();
  if (!msgs().length) ask([]);
  return () => { mc && mc.stop(); stopSpeaking(); sending++; };
}

// ---------- Configuração da entrevista com a Victoria ----------
const TYPES = ["Triagem com RH", "Comportamental (STAR)", "Técnica", "Case / situacional", "Completa (todas as etapas)"];
const SENIORITY = ["Estágio", "Júnior", "Pleno", "Sênior", "Especialista", "Coordenação / Gerência", "Diretoria / C-level"];
const SECTORS = ["Tecnologia", "Finanças e bancos", "Varejo e consumo", "Indústria", "Saúde", "Agronegócio", "Consultoria", "Educação", "Logística", "Energia", "Outro"];

export function renderInterviewSetup(v) {
  const s = store.get(), p = s.profile;
  const c = s.interviewCfg || { lang: p.lang, accent: p.accent, type: TYPES[4], seniority: "Pleno", difficulty: "Realista", questions: 8, sector: "Tecnologia" };
  const vic = personaById("victoria");
  const langs = [...LANGUAGES, PT_BR];
  v.innerHTML = `${backBar("Entrevista simulada", "#/conversar")}
    <div class="card row" style="align-items:flex-start;margin-bottom:18px">
      ${avatar(vic, "lg")}
      <div><b style="font-size:17px">Victoria Hayes</b><div class="small" style="color:var(--pr);font-weight:600">Recrutadora sênior · 18 anos em multinacionais</div>
      <p class="mut small" style="margin:6px 0 0">Ela conduz a entrevista como na vida real: uma pergunta por vez, aprofunda quando a resposta é vaga, cobra exemplos e resultados (método STAR) e, no fim, entrega uma avaliação com nota, pontos fortes, o que melhorar e um plano até o dia da entrevista.</p></div>
    </div>
    ${s.interviews.length ? `<div class="section" style="margin-top:0"><h2>Entrevistas anteriores</h2></div><div class="col" style="margin-bottom:10px">${s.interviews.slice(0, 4).map((it, k) => `<a class="card flat tap row" href="#/relatorio/${k}" style="color:inherit"><b style="font-size:22px;width:52px">${it.report?.overall_score ?? "–"}</b><div style="flex:1"><b>${esc(it.cfg.company || "Empresa")} · ${esc(it.cfg.role || "Vaga")}</b><div class="mut small">${new Date(it.at).toLocaleDateString("pt-BR")} · ${esc(langById(it.cfg.lang)?.name || "Português")}</div></div>${icon("next")}</a>`).join("")}</div>` : ""}
    <form id="f" class="col">
      <div class="section" style="margin:8px 0 0"><h2>A vaga</h2></div>
      <div class="grid2">
        <label class="field">Empresa<input class="input" name="company" maxlength="80" required value="${esc(c.company || "")}" placeholder="Ex.: Google"></label>
        <label class="field">Cargo<input class="input" name="role" maxlength="80" required value="${esc(c.role || "")}" placeholder="Ex.: Product Manager"></label>
        <label class="field">Setor<select class="input" name="sector">${SECTORS.map((x) => `<option ${x === c.sector ? "selected" : ""}>${x}</option>`).join("")}</select></label>
        <label class="field">Senioridade<select class="input" name="seniority">${SENIORITY.map((x) => `<option ${x === c.seniority ? "selected" : ""}>${x}</option>`).join("")}</select></label>
      </div>
      <label class="field">Descrição da vaga <span class="mut" style="font-weight:500">(cole o anúncio: responsabilidades, requisitos)</span><textarea class="input" name="description" maxlength="4000" placeholder="Quanto mais detalhes, mais realistas as perguntas.">${esc(c.description || "")}</textarea></label>
      <label class="field">Sua experiência <span class="mut" style="font-weight:500">(opcional: resumo do currículo)</span><textarea class="input" name="background" maxlength="3000" placeholder="Ex.: 6 anos em produto digital, liderei squad de 8 pessoas, lancei app com 1 milhão de usuários…">${esc(c.background || "")}</textarea></label>

      <div class="section" style="margin:8px 0 0"><h2>A entrevista</h2></div>
      <label class="field">Idioma da entrevista</label>
      <div class="row wrap" id="langs">${langs.map((l) => `<button type="button" class="chip ${c.lang === l.id ? "on" : ""}" data-l="${l.id}">${esc(l.name)}</button>`).join("")}</div>
      <label class="field" id="accWrap">Sotaque<select class="input" name="accent"></select></label>
      <label class="field">Formato<select class="input" name="type">${TYPES.map((x) => `<option ${x === c.type ? "selected" : ""}>${x}</option>`).join("")}</select></label>
      <div class="grid2">
        <label class="field">Nível de exigência<select class="input" name="difficulty">${["Amigável", "Realista", "Exigente"].map((x) => `<option ${x === c.difficulty ? "selected" : ""}>${x}</option>`).join("")}</select></label>
        <label class="field">Número de perguntas<select class="input" name="questions">${[5, 8, 12].map((x) => `<option ${x === +c.questions ? "selected" : ""}>${x}</option>`).join("")}</select></label>
        <label class="field">Data da entrevista real <span class="mut" style="font-weight:500">(opcional)</span><input class="input" type="date" name="date" value="${esc(c.date || "")}"></label>
      </div>
      <p class="err" id="er"></p>
      <button class="btn pr block" style="margin-top:6px">${icon("briefcase", 18)} Começar a entrevista</button>
    </form>`;
  let lang = c.lang;
  const f = $("#f", v);
  const fillAcc = () => {
    const l = langs.find((x) => x.id === lang);
    f.accent.innerHTML = l.accents.map((a) => `<option value="${a.code}" ${a.code === c.accent ? "selected" : ""}>${a.name}</option>`).join("");
    $("#accWrap", v).classList.toggle("hidden", l.accents.length < 2);
  };
  fillAcc();
  $$("#langs .chip", v).forEach((b) => (b.onclick = () => { lang = b.dataset.l; $$("#langs .chip", v).forEach((x) => x.classList.toggle("on", x === b)); fillAcc(); }));
  f.onsubmit = (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(f));
    if (!d.company.trim() || !d.role.trim()) { $("#er", v).textContent = "Informe a empresa e o cargo."; return; }
    const cfg = { ...d, lang, questions: +d.questions };
    store.set((s2) => {
      s2.interviewCfg = cfg;
      Object.keys(s2.chats).filter((k) => k.startsWith("victoria|")).forEach((k) => delete s2.chats[k]);
      if (cfg.date && !s2.profile.deadline) { s2.profile.deadline = cfg.date; s2.profile.deadlineLabel = `a entrevista na ${cfg.company}`; }
    }, { silent: true });
    location.hash = "#/chat/victoria/entrevista";
  };
}

// ---------- Relatório ----------
export function renderReport(v, idx) {
  const it = store.get().interviews[idx];
  if (!it) { location.hash = "#/entrevista"; return; }
  const r = it.report || {}, c = it.cfg;
  const bar = (label, val, note) => `<div><div class="row between small"><b>${esc(label)}</b><span>${val ?? "–"}/100</span></div><div class="bar" style="margin:5px 0"><i style="width:${val || 0}%"></i></div>${note ? `<div class="mut small">${esc(note)}</div>` : ""}</div>`;
  const list = (a) => `<ul class="clean">${(a || []).map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`;
  v.innerHTML = `${backBar("Avaliação da entrevista", "#/entrevista")}
    <div class="card report row" style="gap:20px;align-items:center">
      <div class="score">${r.overall_score ?? "–"}</div>
      <div style="flex:1"><span class="tag ${r.overall_score >= 75 ? "pr" : "gold"}">${esc(r.recommendation || "")}</span>
      <div style="font-weight:700;margin-top:6px">${esc(c.role)} · ${esc(c.company)}</div><div class="mut small">${esc(langById(c.lang)?.name || "Português")} · ${esc(c.type)} · ${new Date(it.at).toLocaleDateString("pt-BR")}</div></div>
    </div>
    ${r.summary ? `<p style="margin:16px 2px">${esc(r.summary)}</p>` : ""}
    <div class="section"><h2>Competências</h2></div>
    <div class="card flat col">${(r.competencies || []).map((x) => bar(x.name, x.score, x.comment)).join("")}</div>
    <div class="section"><h2>Idioma</h2></div>
    <div class="card flat col">${bar("Fluência", r.language?.fluency)}${bar("Gramática", r.language?.grammar)}${bar("Vocabulário", r.language?.vocabulary)}${r.language?.comment ? `<p class="mut small" style="margin:0">${esc(r.language.comment)}</p>` : ""}</div>
    <div class="grid2" style="margin-top:14px">
      <div class="card flat"><h3 style="font-size:16px;margin-bottom:8px" class="okc">Pontos fortes</h3>${list(r.strengths)}</div>
      <div class="card flat"><h3 style="font-size:16px;margin-bottom:8px;color:var(--gold)">O que melhorar</h3>${list(r.improvements)}</div>
    </div>
    ${(r.better_answers || []).length ? `<div class="section"><h2>Respostas mais fortes</h2></div><div class="col">${r.better_answers.map((b) => `<div class="card flat"><div class="mut small">${esc(b.question)}</div><p style="margin:8px 0 0">${esc(b.better_answer)}</p></div>`).join("")}</div>` : ""}
    ${(r.questions_to_ask || []).length ? `<div class="section"><h2>Perguntas para fazer ao entrevistador</h2></div><div class="card flat">${list(r.questions_to_ask)}</div>` : ""}
    ${(r.plan || []).length ? `<div class="section"><h2>Plano até a entrevista</h2></div><div class="card flat">${list(r.plan)}</div>` : ""}
    <div class="row wrap" style="margin-top:20px"><a class="btn pr" href="#/entrevista">${icon("refresh", 17)} Nova entrevista</a><a class="btn ghost" href="#/inicio">Início</a></div>`;
}
