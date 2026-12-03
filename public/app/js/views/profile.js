import * as store from "../store.js";
import * as be from "../backend.js";
import { icon } from "../icons.js";
import { esc, $, $$, toast, sheet, langBadge } from "../ui.js";
import { LANGUAGES, LEVELS, GOALS, langById } from "../data/languages.js";
import { weekStrip } from "./home.js";
import { forceUpdate } from "../update.js";

const DOW = ["D", "S", "T", "Q", "Q", "S", "S"];

// ---------- Login ----------
export function renderAuth(root) {
  const backend = be.hasBackend();
  let mode = location.hash === "#/cadastro" ? "up" : "in";
  const draw = (msg = "", ok = "") => {
    root.innerHTML = `<div class="auth"><div class="box">
      <a class="brand" href="../" style="margin-bottom:26px"><img class="logo" src="icons/logo.png" alt=""><span>Speak<b>IN</b></span></a>
      <h1 class="serif" style="font-size:34px;line-height:1.1">${!backend ? "Comece a falar hoje." : mode === "up" ? "Crie sua conta e comece a falar." : "Que bom ver você."}</h1>
      <p class="mut">Tutores especialistas, personagens históricos e entrevistas reais com a Victoria, em 8 idiomas.</p>
      ${backend ? `<div class="card col" style="margin-top:18px">
        <div class="row"><button class="chip ${mode === "in" ? "on" : ""}" data-m="in">Entrar</button><button class="chip ${mode === "up" ? "on" : ""}" data-m="up">Criar conta</button></div>
        <form id="f" class="col">
          ${mode === "up" ? `<label class="field">Nome<input class="input" name="name" autocomplete="name" required maxlength="60"></label>` : ""}
          <label class="field">E-mail<input class="input" name="email" type="email" autocomplete="email" required></label>
          <label class="field">Senha<input class="input" name="pw" type="password" autocomplete="${mode === "up" ? "new-password" : "current-password"}" required minlength="8"></label>
          <p class="err">${esc(msg)}</p><p class="okc small">${esc(ok)}</p>
          <button class="btn pr block" id="go">${mode === "up" ? "Criar conta grátis" : "Entrar"}</button>
        </form>
        <button class="btn ghost block" id="google"><svg width="18" height="18" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.3 0-9.7-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>Continuar com Google</button>
        ${mode === "in" ? `<button class="btn ghost sm" id="forgot" style="align-self:center;border:0">Esqueci a senha</button>` : ""}
      </div>
      <button class="btn ghost block" id="local" style="margin-top:12px;border:0">Experimentar sem conta (salvo só neste aparelho)</button>`
      : `<div class="card col" style="margin-top:18px">
        <p style="margin:0">Comece agora. Seu progresso fica salvo neste aparelho.</p>
        <button class="btn pr block" id="local">Começar agora ${icon("next", 17)}</button>
        <p class="mut small" style="margin:0">As contas com login e a IA ao vivo entram no ar quando o servidor do SpeakIN for ativado. Até lá, as conversas funcionam em modo demonstração.</p>
      </div>`}
      <p class="mut tiny" style="margin-top:18px">Ao continuar você concorda com os <a href="../termos.html" target="_blank">Termos de Uso</a> e a <a href="../privacidade.html" target="_blank">Política de Privacidade</a>. Áudio do microfone é processado pelo seu navegador e não é gravado pelo SpeakIN.</p>
    </div></div>`;
    $$("[data-m]", root).forEach((b) => (b.onclick = () => { mode = b.dataset.m; draw(); }));
    const local = $("#local", root); if (local) local.onclick = () => { be.setLocalMode(true); window.SpeakIN.route(); };
    const f = $("#f", root);
    if (!f) return;
    f.onsubmit = async (e) => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(f));
      $("#go", root).disabled = true;
      try {
        if (mode === "up") {
          const confirm = await be.signUp(d.email.trim(), d.pw, d.name.trim());
          store.set((s) => { s.profile.name = d.name.trim(); }, { silent: true });
          if (confirm) return draw("", "Conta criada! Abra o link que enviamos para o seu e-mail para confirmar.");
        } else await be.signIn(d.email.trim(), d.pw);
        be.setLocalMode(false);
      } catch (x) { draw(x.message); }
    };
    $("#google", root).onclick = async () => { try { await be.signInGoogle(); } catch (x) { draw(x.message); } };
    const fg = $("#forgot", root);
    if (fg) fg.onclick = async () => {
      const email = f.email.value.trim();
      if (!email) return draw("Digite seu e-mail acima e toque em Esqueci a senha.");
      try { await be.resetPassword(email); draw("", "Enviamos um link para redefinir a senha."); } catch (x) { draw(x.message); }
    };
  };
  draw();
}

// ---------- Onboarding ----------
export function renderOnboarding(root) {
  const s = store.get();
  const d = JSON.parse(JSON.stringify(s.profile));
  if (!d.name && be.user()) d.name = be.user().user_metadata?.name || "";
  let step = 0;
  const STEPS = 6;
  const nav = (canNext = true, label = "Continuar") => `<div class="row" style="margin-top:22px">
      ${step ? `<button class="btn ghost" id="prev">${icon("back", 17)}</button>` : ""}
      <button class="btn pr" id="next" style="flex:1" ${canNext ? "" : "disabled"}>${label}</button></div>`;
  const draw = () => {
    let body = "";
    if (step === 0) body = `<h1 class="serif" style="font-size:32px">Vamos montar o seu plano.</h1>
      <p class="mut">Seis perguntas rápidas. Você pode mudar tudo depois no perfil.</p>
      <label class="field">Como quer ser chamado?<input class="input" id="name" maxlength="40" value="${esc(d.name)}" placeholder="Seu nome"></label>${nav()}`;
    if (step === 1) {
      const l = langById(d.lang);
      body = `<h1 class="serif" style="font-size:30px">Qual idioma você quer falar?</h1>
      <div class="pick" style="margin-top:14px">${LANGUAGES.map((x) => `<button data-l="${x.id}" class="${x.id === d.lang ? "on" : ""}"><span class="lang-badge" style="background:${x.color}">${x.short}</span><span>${esc(x.name)}<small>${esc(x.native)}</small></span></button>`).join("")}</div>
      ${l.accents.length > 1 ? `<label class="field" style="margin-top:16px">Sotaque preferido</label><div class="row wrap">${l.accents.map((a) => `<button class="chip ${a.code === d.accent ? "on" : ""}" data-a="${a.code}">${esc(a.name)}</button>`).join("")}</div>` : ""}${nav()}`;
    }
    if (step === 2) body = `<h1 class="serif" style="font-size:30px">Qual é o seu nível hoje?</h1>
      <p class="mut">Os tutores ajustam vocabulário e velocidade ao seu nível.</p>
      <div class="col">${LEVELS.map((x) => `<button class="opt ${x.id === d.level ? "ok" : ""}" data-lv="${x.id}"><kbd>${x.id}</kbd><span><b>${x.name}</b><br><span class="mut small" style="font-weight:500">${x.desc}</span></span></button>`).join("")}</div>${nav()}`;
    if (step === 3) body = `<h1 class="serif" style="font-size:30px">Para que você quer o idioma?</h1>
      <p class="mut">Escolha um ou mais objetivos.</p>
      <div class="pick">${GOALS.map((g) => `<button data-g="${g.id}" class="${d.goals.includes(g.id) ? "on" : ""}">${icon(g.icon)}<span>${esc(g.name)}</span></button>`).join("")}</div>
      <div class="card flat col" style="margin-top:16px">
        <b>Tem uma data marcada? <span class="mut" style="font-weight:500">(opcional)</span></b>
        <div class="grid2"><label class="field">O quê<input class="input" id="dlLabel" maxlength="60" value="${esc(d.deadlineLabel)}" placeholder="Ex.: minha viagem a Londres"></label>
        <label class="field">Quando<input class="input" type="date" id="dl" value="${esc(d.deadline)}"></label></div>
      </div>${nav(d.goals.length > 0)}`;
    if (step === 4) {
      const hrs = ((d.days.length * d.minutes) / 60).toFixed(1).replace(".", ",");
      body = `<h1 class="serif" style="font-size:30px">Quanto tempo você tem?</h1>
      <label class="field" style="margin-top:12px">Dias da semana</label>
      <div class="daypick">${DOW.map((n, i) => `<button class="${d.days.includes(i) ? "on" : ""}" data-d="${i}" aria-label="${store.DOW_NAMES[i]}">${n}</button>`).join("")}</div>
      <label class="field" style="margin-top:18px">Minutos por dia: <b id="mv">${d.minutes} min</b><input type="range" min="5" max="90" step="5" id="min" value="${d.minutes}"></label>
      <label class="field" style="margin-top:12px">Melhor horário<input class="input" type="time" id="time" value="${esc(d.time)}"></label>
      <div class="notice" style="margin-top:16px">${icon("clock", 18)}<span>Total: <b id="tot">${hrs} h por semana</b>. ${+hrs.replace(",", ".") >= 2 ? "Ótimo ritmo para evoluir de nível em poucos meses." : "Pouco tempo, bem usado, já faz diferença: o segredo é a constância."}</span></div>
      ${nav(d.days.length > 0)}`;
    }
    if (step === 5) {
      store.set((st) => { st.profile = { ...st.profile, ...d }; }, { silent: true });
      const plan = store.weekPlan(), l = langById(d.lang);
      body = `<h1 class="serif" style="font-size:30px">Seu plano está pronto, ${esc(d.name.split(" ")[0] || "")}.</h1>
      <p class="mut">${langBadge(d.lang)} ${esc(l.name)} · nível ${d.level} · ${d.days.length} dias por semana · ${d.minutes} min por dia · meta de ${store.dailyGoal()} XP por dia.</p>
      <div class="col">${plan.map((p) => `<div class="card flat row" style="align-items:flex-start"><b style="width:40px">${p.name}</b><div class="small">${p.items.map((i) => esc(i.label)).join("<br>")}</div></div>`).join("")}</div>
      ${nav(true, "Começar a falar")}`;
    }
    root.innerHTML = `<div class="auth"><div class="box" style="max-width:560px">
      <div class="steps">${Array.from({ length: STEPS }, (_, i) => `<i class="${i <= step ? "on" : ""}"></i>`).join("")}</div>${body}</div></div>`;
    bind();
  };
  const bind = () => {
    const nx = $("#next", root), pv = $("#prev", root);
    if (pv) pv.onclick = () => { step--; draw(); };
    if (step === 0) { const n = $("#name", root); if (!/iP(hone|ad|od)/.test(navigator.userAgent)) n.focus(); n.oninput = () => { d.name = n.value.trim(); store.set((st) => { st.profile.name = d.name; }, { silent: true }); }; n.onkeydown = (e) => e.key === "Enter" && nx.click(); }
    $$("[data-l]", root).forEach((b) => (b.onclick = () => { d.lang = b.dataset.l; d.accent = langById(d.lang).accents[0].code; draw(); }));
    $$("[data-a]", root).forEach((b) => (b.onclick = () => { d.accent = b.dataset.a; draw(); }));
    $$("[data-lv]", root).forEach((b) => (b.onclick = () => { d.level = b.dataset.lv; draw(); }));
    $$("[data-g]", root).forEach((b) => (b.onclick = () => { d.goals = d.goals.includes(b.dataset.g) ? d.goals.filter((x) => x !== b.dataset.g) : [...d.goals, b.dataset.g]; d.deadlineLabel = $("#dlLabel", root).value; d.deadline = $("#dl", root).value; draw(); }));
    if (step === 3) { $("#dlLabel", root).oninput = (e) => (d.deadlineLabel = e.target.value); $("#dl", root).oninput = (e) => (d.deadline = e.target.value); }
    $$("[data-d]", root).forEach((b) => (b.onclick = () => { const i = +b.dataset.d; d.days = d.days.includes(i) ? d.days.filter((x) => x !== i) : [...d.days, i].sort(); draw(); }));
    if (step === 4) {
      $("#min", root).oninput = (e) => { d.minutes = +e.target.value; $("#mv", root).textContent = d.minutes + " min"; $("#tot", root).textContent = ((d.days.length * d.minutes) / 60).toFixed(1).replace(".", ",") + " h por semana"; };
      $("#time", root).oninput = (e) => (d.time = e.target.value);
    }
    nx.onclick = () => {
      if (step < STEPS - 1) { step++; draw(); return; }
      store.set((st) => { st.profile = { ...st.profile, ...d, onboarded: true }; });
      location.hash = "#/inicio"; window.SpeakIN.route();
    };
  };
  draw();
}

// ---------- Progresso ----------
export function renderProgress(v) {
  const s = store.get(), lv = store.levelOf(s.xp), floor = store.levelFloor(lv), ceil = store.levelFloor(lv + 1);
  const words = store.allCards(s.profile.lang), mastered = words.filter((c) => c.box >= 4).length;
  const acc = s.stats.answers ? Math.round((s.stats.correct / s.stats.answers) * 100) : 0;
  const days = Array.from({ length: 14 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 13 + i); return { k: store.today(d), d }; });
  const max = Math.max(store.dailyGoal(), ...days.map((x) => s.history[x.k] || 0));
  v.innerHTML = `<div class="topbar"><h1 class="serif" style="font-size:30px">Progresso</h1></div>
    <div class="card hero">
      <div class="row between" style="position:relative;z-index:1"><div><span class="eyebrow" style="color:rgba(255,255,255,.75)">Nível</span><div class="serif" style="font-size:46px;line-height:1">${lv}</div></div>
      <div style="text-align:right"><b style="font-size:22px">${s.xp} XP</b><div class="mut small">faltam ${ceil - s.xp} para o nível ${lv + 1}</div></div></div>
      <div class="bar" style="margin-top:14px;background:rgba(255,255,255,.25);position:relative;z-index:1"><i style="background:#fff;width:${Math.round(((s.xp - floor) / (ceil - floor)) * 100)}%"></i></div>
    </div>
    <div class="grid3" style="margin-top:14px">
      ${statCard("flame", store.liveStreak(), "dias seguidos", `recorde: ${s.streak.best}`)}
      ${statCard("cards", words.length, "palavras e frases", `${mastered} dominadas`)}
      ${statCard("target", acc + "%", "de acertos", `${s.stats.answers} respostas`)}
      ${statCard("chat", s.stats.messages, "mensagens", `${s.stats.personas.length} interlocutores`)}
    </div>
    <div class="section"><h2>Últimos 14 dias</h2><span class="mut small">meta: ${store.dailyGoal()} XP/dia</span></div>
    <div class="card flat"><div style="display:flex;align-items:flex-end;gap:6px;height:130px">${days.map((x) => { const val = s.history[x.k] || 0; return `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:6px;height:100%;justify-content:flex-end" title="${val} XP"><div style="width:100%;max-width:26px;border-radius:7px;background:${val >= store.dailyGoal() ? "var(--pr2)" : val ? "var(--pr)" : "var(--bg2)"};height:${Math.max(6, Math.round((val / max) * 100))}%"></div><span class="tiny mut">${x.d.getDate()}</span></div>`; }).join("")}</div></div>
    <div class="section"><h2>Esta semana</h2></div><div class="card flat">${weekStrip(s)}</div>
    <div class="section"><h2>Conquistas</h2><span class="mut small">${s.badges.length}/${store.BADGES.length}</span></div>
    <div class="grid3">${store.BADGES.map((b) => { const got = s.badges.includes(b.id); return `<div class="card flat col" style="gap:6px;${got ? "" : "opacity:.5"}"><div class="iconbtn" style="border:0;background:${got ? "var(--goldSoft)" : "var(--bg2)"};color:${got ? "var(--gold)" : "var(--mut)"}">${icon("trophy")}</div><b class="small">${esc(b.name)}</b><span class="mut tiny">${esc(b.desc)}</span></div>`; }).join("")}</div>
    ${s.interviews.length ? `<div class="section"><h2>Entrevistas</h2></div><div class="col">${s.interviews.map((it, k) => `<a class="card flat tap row" href="#/relatorio/${k}" style="color:inherit"><b style="font-size:22px;width:52px">${it.report?.overall_score ?? "–"}</b><div style="flex:1"><b>${esc(it.cfg.company)} · ${esc(it.cfg.role)}</b><div class="mut small">${new Date(it.at).toLocaleDateString("pt-BR")}</div></div>${icon("next")}</a>`).join("")}</div>` : ""}`;
}
const statCard = (ic, val, label, sub) => `<div class="card flat stat"><span style="color:var(--pr)">${icon(ic)}</span><b>${val}</b><span class="small">${label}</span><span class="mut tiny">${sub}</span></div>`;

// ---------- Perfil e configurações ----------
let installEvt = null;
window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); installEvt = e; });

export function renderProfile(v) {
  const s = store.get(), p = s.profile, l = langById(p.lang), u = be.user();
  v.innerHTML = `<div class="topbar"><h1 class="serif" style="font-size:30px">Perfil e metas</h1></div>
    <div class="card row">
      <div class="av lg" style="--h:250">${esc((p.name || "?").slice(0, 1).toUpperCase())}</div>
      <div style="flex:1;min-width:0"><b style="font-size:18px">${esc(p.name || "Aluno")}</b><div class="mut small">${u ? esc(u.email) : "Modo local · salvo neste aparelho"}</div>
      <div class="small" style="margin-top:4px">${langBadge(p.lang)} ${esc(l.name)} · ${p.level} · ${esc(l.accents.find((a) => a.code === p.accent)?.name || "")}</div></div>
    </div>
    <a class="card tap row" href="#/plano" style="color:inherit;margin-top:14px"><div class="iconbtn" style="border:0;background:var(--goldSoft);color:var(--gold)">${icon("star")}</div><div style="flex:1"><b>Meu plano</b><div class="mut small">Grátis ou Pro · uso de hoje · assinatura</div></div>${icon("next")}</a>
    <div class="section"><h2>Plano de estudos</h2><a class="btn soft sm" href="#/boas-vindas">${icon("refresh", 15)} Refazer</a></div>
    <div class="card flat col">
      <div class="row between"><span>Objetivos</span><b class="small" style="text-align:right">${p.goals.map((g) => GOALS.find((x) => x.id === g)?.name).filter(Boolean).join(", ") || "–"}</b></div>
      <div class="row between"><span>Dias</span><b class="small">${p.days.map((d) => store.DOW_NAMES[d]).join(", ")}</b></div>
      <div class="row between"><span>Tempo</span><b class="small">${p.minutes} min/dia · ${((p.days.length * p.minutes) / 60).toFixed(1).replace(".", ",")} h/semana · ${esc(p.time)}</b></div>
      ${p.deadline ? `<div class="row between"><span>Data-alvo</span><b class="small">${esc(p.deadlineLabel || "meta")} · ${new Date(p.deadline + "T12:00").toLocaleDateString("pt-BR")}</b></div>` : ""}
      <button class="btn ghost sm" id="ics" style="align-self:flex-start">${icon("clock", 15)} Adicionar lembretes ao calendário</button>
    </div>
    <div class="section"><h2>Idioma</h2></div>
    <div class="card flat col">
      <label class="field">Idioma que estou aprendendo<select class="input" id="lang">${LANGUAGES.map((x) => `<option value="${x.id}" ${x.id === p.lang ? "selected" : ""}>${esc(x.name)}</option>`).join("")}</select></label>
      <label class="field">Sotaque<select class="input" id="acc">${l.accents.map((a) => `<option value="${a.code}" ${a.code === p.accent ? "selected" : ""}>${esc(a.name)}</option>`).join("")}</select></label>
      <label class="field">Nível<select class="input" id="lvl">${LEVELS.map((x) => `<option value="${x.id}" ${x.id === p.level ? "selected" : ""}>${x.id} · ${x.name}</option>`).join("")}</select></label>
    </div>
    <div class="section"><h2>Preferências</h2></div>
    <div class="card flat col">
      <label class="row between"><span>Tema</span><select class="input" id="theme" style="width:auto"><option value="light">Claro</option><option value="dark">Escuro</option><option value="auto">Automático</option></select></label>
      <label class="field">Velocidade da voz: <b id="rv">${s.settings.rate.toFixed(1)}x</b><input type="range" id="rate" min="0.6" max="1.3" step="0.1" value="${s.settings.rate}"></label>
      <label class="row between"><span>Mostrar tradução nas conversas</span><input type="checkbox" id="tr" ${s.settings.translation ? "checked" : ""}></label>
      <label class="row between"><span>Ler respostas em voz alta</span><input type="checkbox" id="as" ${s.settings.autoSpeak ? "checked" : ""}></label>
      <label class="row between"><span>Enviar ao parar o microfone</span><input type="checkbox" id="asd" ${s.settings.autoSend ? "checked" : ""}></label>
    </div>
    <div class="section"><h2>App</h2></div>
    <div class="card flat col">
      <button class="btn ghost" id="upd">${icon("refresh", 17)} Atualizar o app</button>
      <button class="btn ghost" id="install">${icon("sparkle", 17)} Instalar o SpeakIN no celular/computador</button>
      ${u ? `<button class="btn ghost" id="out">${icon("logout", 17)} Sair</button><button class="btn ghost" id="del" style="color:var(--er)">${icon("trash", 17)} Excluir minha conta e dados</button>`
        : `${be.hasBackend() ? `<button class="btn pr" id="login">Criar conta para salvar na nuvem</button>` : ""}<button class="btn ghost" id="wipe" style="color:var(--er)">${icon("trash", 17)} Apagar dados deste aparelho</button>`}
      <a class="small" href="../" style="align-self:center">Sobre o SpeakIN · uma solução GTS</a>
    </div>`;
  $("#theme", v).value = s.settings.theme;
  const setP = (f) => store.set((st) => f(st.profile));
  $("#lang", v).onchange = (e) => { const nl = langById(e.target.value); setP((pp) => { pp.lang = nl.id; pp.accent = nl.accents[0].code; }); renderProfile(v); toast("Idioma trocado para " + nl.name, "", "globe"); };
  $("#acc", v).onchange = (e) => setP((pp) => (pp.accent = e.target.value));
  $("#lvl", v).onchange = (e) => setP((pp) => (pp.level = e.target.value));
  $("#theme", v).onchange = (e) => store.set((st) => (st.settings.theme = e.target.value));
  $("#rate", v).oninput = (e) => { $("#rv", v).textContent = (+e.target.value).toFixed(1) + "x"; store.set((st) => (st.settings.rate = +e.target.value), { silent: true }); };
  $("#tr", v).onchange = (e) => store.set((st) => (st.settings.translation = e.target.checked), { silent: true });
  $("#as", v).onchange = (e) => store.set((st) => (st.settings.autoSpeak = e.target.checked), { silent: true });
  $("#asd", v).onchange = (e) => store.set((st) => (st.settings.autoSend = e.target.checked), { silent: true });
  $("#ics", v).onclick = () => downloadIcs(p);
  $("#upd", v).onclick = async (e) => { e.target.disabled = true; e.target.textContent = "Atualizando…"; try { await forceUpdate(); } catch (_) { location.reload(); } };
  $("#install", v).onclick = async () => {
    if (installEvt) { installEvt.prompt(); installEvt = null; return; }
    sheet(`<div class="col"><h2>Instalar o app</h2>
      <p><b>Android (Chrome):</b> menu ⋮ → <i>Instalar app</i> ou <i>Adicionar à tela inicial</i>.</p>
      <p><b>iPhone (Safari):</b> botão Compartilhar → <i>Adicionar à Tela de Início</i>.</p>
      <p><b>Computador (Chrome/Edge):</b> ícone de instalar na barra de endereço.</p>
      <button class="btn" data-close>Entendi</button></div>`);
  };
  const out = $("#out", v); if (out) out.onclick = async () => { await be.signOut(); be.setLocalMode(false); window.SpeakIN.route(); };
  const login = $("#login", v); if (login) login.onclick = () => { be.setLocalMode(false); location.hash = "#/cadastro"; window.SpeakIN.route(); };
  const del = $("#del", v); if (del) del.onclick = () => confirmSheet("Excluir conta?", "Sua conta, conversas, relatórios e progresso serão apagados para sempre. Não dá para desfazer.", "Excluir tudo", async () => { await be.deleteAccount(); store.resetAll(); be.setLocalMode(false); window.SpeakIN.route(); });
  const wipe = $("#wipe", v); if (wipe) wipe.onclick = () => confirmSheet("Apagar dados deste aparelho?", "Seu progresso, conversas e relatórios salvos aqui serão apagados. Não dá para desfazer.", "Apagar", () => { store.resetAll(); be.setLocalMode(false); location.hash = ""; window.SpeakIN.route(); });
}

function confirmSheet(title, text, btn, action) {
  const { el, close } = sheet(`<div class="col"><h2>${esc(title)}</h2><p class="mut" style="margin:0">${esc(text)}</p><p class="err" id="er"></p>
    <div class="row"><button class="btn ghost" data-close style="flex:1">Cancelar</button><button class="btn" id="ok" style="flex:1;background:var(--er);color:#fff">${esc(btn)}</button></div></div>`);
  $("#ok", el).onclick = async () => { try { await action(); close(); } catch (e) { $("#er", el).textContent = e.message; } };
}

// Lembretes semanais recorrentes (.ics): funciona no Google Agenda, Outlook e iPhone, sem servidor de notificações.
function downloadIcs(p) {
  const days = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];
  const [hh, mm] = (p.time || "19:00").split(":");
  const start = new Date(); start.setHours(+hh, +mm, 0, 0);
  const end = new Date(start.getTime() + p.minutes * 60000);
  const fmt = (d) => d.getFullYear() + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0") + "T" + String(d.getHours()).padStart(2, "0") + String(d.getMinutes()).padStart(2, "0") + "00";
  const url = location.origin + location.pathname;
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//SpeakIN//PT-BR", "BEGIN:VEVENT", "UID:speakin-" + Date.now() + "@speakin",
    "DTSTAMP:" + fmt(new Date()), "DTSTART:" + fmt(start), "DTEND:" + fmt(end),
    "RRULE:FREQ=WEEKLY;BYDAY=" + p.days.map((d) => days[d]).join(","),
    "SUMMARY:SpeakIN · " + p.minutes + " min de " + langById(p.lang).name.toLowerCase(), "DESCRIPTION:Hora de praticar! " + url, "URL:" + url,
    "BEGIN:VALARM", "TRIGGER:-PT5M", "ACTION:DISPLAY", "DESCRIPTION:SpeakIN em 5 minutos", "END:VALARM", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
  a.download = "speakin-lembretes.ics"; a.click();
  toast("Abra o arquivo para adicionar ao calendário", "", "clock");
}
