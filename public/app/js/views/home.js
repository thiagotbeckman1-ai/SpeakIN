import * as store from "../store.js";
import { icon } from "../icons.js";
import { esc, avatar, langBadge } from "../ui.js";
import { langById } from "../data/languages.js";
import { LESSONS } from "../data/lessons.js";
import { TUTORS, HISTORICAL } from "../data/personas.js";

export function renderHome(v) {
  const s = store.get(), p = s.profile, l = langById(p.lang);
  const goal = store.dailyGoal(), got = store.todayXp(), pct = Math.min(100, Math.round((got / goal) * 100));
  const streak = store.liveStreak(), lv = store.levelOf(s.xp);
  const due = store.dueCards(p.lang).length;
  const dl = store.deadlineDays();
  const next = LESSONS.find((x) => !s.lessons[x.id]) || LESSONS[0];
  const dow = new Date().getDay();
  const studyToday = p.days.includes(dow);
  const plan = store.weekPlan();
  const todayPlan = plan.find((d) => d.dow === dow);
  const hour = new Date().getHours();
  const hello = hour < 5 ? "Boa noite" : hour < 12 ? "Bom dia" : hour < 18 ? "Boa tarde" : "Boa noite";
  const hist = HISTORICAL[(new Date().getDate()) % HISTORICAL.length];

  v.innerHTML = `
  <div class="topbar">
    <a class="brand" href="#/inicio"><img class="logo" src="icons/logo.png" alt=""><span>Speak<b>IN</b></span></a>
    <div class="row">
      <span class="tag gold" title="Sequência de dias">${icon("flame", 14)} ${streak}</span>
      <a class="iconbtn" href="#/perfil" aria-label="Perfil">${icon("user")}</a>
    </div>
  </div>

  <p class="mut" style="margin:0">${hello}${p.name ? ", " + esc(p.name.split(" ")[0]) : ""}</p>
  <h1 class="serif" style="font-size:32px;margin:2px 0 18px">${pct >= 100 ? "Meta de hoje cumprida." : studyToday ? "Hoje é dia de " + esc(l.name.toLowerCase()) + "." : "Dia livre. Que tal 5 minutos?"}</h1>

  <div class="card hero">
    <div class="row between" style="position:relative;z-index:1">
      <div class="col" style="gap:4px">
        <span class="eyebrow" style="color:rgba(255,255,255,.75)">Meta diária · ${p.minutes} min</span>
        <b style="font-size:26px">${got} / ${goal} XP</b>
        <span class="mut small">Nível ${lv} · ${langBadge(p.lang)} ${esc(l.name)} ${p.level}</span>
      </div>
      <div class="ring" style="--p:${pct}"><span>${pct}%</span></div>
    </div>
    <div class="row wrap" style="margin-top:16px;position:relative;z-index:1">
      <a class="btn white" href="#/licao/${next.id}">${icon("book", 17)} Continuar: ${esc(next.title)}</a>
      ${due ? `<a class="btn ghost" style="color:#fff;border-color:rgba(255,255,255,.4)" href="#/revisar">${icon("cards", 17)} ${due} para revisar</a>` : ""}
    </div>
  </div>

  ${dl !== null && dl >= 0 ? `<div class="card flat" style="margin-top:14px;display:flex;gap:14px;align-items:center">
    <div class="iconbtn" style="border:0;background:var(--goldSoft);color:var(--gold)">${icon("hourglass")}</div>
    <div style="flex:1"><b>${dl === 0 ? "É hoje!" : `Faltam ${dl} dia${dl > 1 ? "s" : ""}`}</b> <span class="mut">para ${esc(p.deadlineLabel || "a sua meta")}.</span>
    <div class="mut small">${p.goals.includes("carreira") ? "Treine com a Victoria pelo menos 2 vezes antes." : "Foque nas lições de viagem e nas cenas com o Lucas."}</div></div>
  </div>` : ""}

  <div class="section"><h2>Seu ciclo de hoje</h2><a class="small" href="#/perfil">Ajustar plano</a></div>
  <div class="grid2">
    ${cycleCard(1, "Aprender", `Vocabulário e frases de “${esc(next.title)}”`, `#/licao/${next.id}`, "book")}
    ${cycleCard(2, "Praticar", "Exercícios de ouvir, montar, escrever e falar", `#/praticar/${next.id}`, "target")}
    ${cycleCard(3, "Conversar", todayPlan ? esc(todayPlan.items[1].label) : "Converse com um tutor ou personagem", todayPlan ? todayPlan.items[1].to : "#/conversar", "chat")}
    ${cycleCard(4, "Revisar", due ? `${due} palavra${due > 1 ? "s" : ""} esperando revisão` : "Tudo revisado por hoje", "#/revisar", "cards")}
  </div>

  <div class="section"><h2>Converse agora</h2><a class="small" href="#/conversar">Ver todos</a></div>
  <div class="grid2">
    <a class="card tap row" href="#/chat/${hist.id}" style="color:inherit">
      ${avatar(hist)}<div style="flex:1;min-width:0"><span class="eyebrow">Personagem do dia</span><b style="display:block">${esc(hist.name)}</b><span class="mut small">${esc(hist.title)} · ${esc(hist.years)}</span></div>${icon("next")}
    </a>
    <a class="card tap row" href="#/entrevista" style="color:inherit">
      ${avatar(TUTORS.find((t) => t.id === "victoria"))}<div style="flex:1;min-width:0"><span class="eyebrow">Entrevista simulada</span><b style="display:block">Victoria Hayes</b><span class="mut small">RH · entrevista real com nota</span></div>${icon("next")}
    </a>
  </div>

  <div class="section"><h2>Sua semana</h2><span class="mut small">${p.days.length} dias · ${p.minutes} min por dia</span></div>
  <div class="card flat">${weekStrip(s)}</div>
  `;
}

function cycleCard(n, title, text, href, ic) {
  return `<a class="card tap flat row" href="${href}" style="color:inherit;align-items:flex-start">
    <div class="iconbtn" style="border:0;background:var(--prSoft);color:var(--pr)">${icon(ic)}</div>
    <div style="flex:1;min-width:0"><span class="eyebrow">${n} · ${title}</span><div style="font-weight:600;margin-top:2px">${text}</div></div>
  </a>`;
}

export function weekStrip(s) {
  const now = new Date(), start = new Date(now); start.setDate(now.getDate() - now.getDay());
  return `<div class="week">${store.DOW_NAMES.map((n, i) => {
    const d = new Date(start); d.setDate(start.getDate() + i);
    const key = store.today(d), xp = s.history[key] || 0;
    const cls = [xp ? "on" : "", s.profile.days.includes(i) && !xp ? "plan" : "", key === store.today() ? "today" : ""].join(" ");
    return `<div><i class="${cls}">${xp ? icon("check", 15, 2.6) : ""}</i>${n}</div>`;
  }).join("")}</div>`;
}
