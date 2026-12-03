import * as store from "./store.js";
import * as be from "./backend.js";
import { icon } from "./icons.js";
import { toast, sheet } from "./ui.js";
import { renderHome } from "./views/home.js";
import { renderLearn, renderLesson, renderPractice, renderReview } from "./views/learn.js";
import { renderTalk, renderChat, renderInterviewSetup, renderReport } from "./views/chat.js";
import { renderAuth, renderOnboarding, renderProgress, renderProfile } from "./views/profile.js";
import { renderPlan, paywallSheet } from "./views/plan.js";

const NAV = [
  { href: "#/inicio", label: "Início", ic: "home" },
  { href: "#/aprender", label: "Aprender", ic: "book" },
  { href: "#/conversar", label: "Conversar", ic: "chat" },
  { href: "#/revisar", label: "Revisar", ic: "cards" },
  { href: "#/progresso", label: "Progresso", ic: "chart" },
];

const app = document.getElementById("app");
let cleanup = null;

function shell() {
  app.innerHTML = `<div class="shell">
    <aside class="side">
      <a class="brand" href="#/inicio"><img class="logo" src="icons/logo.png" alt=""><span>Speak<b>IN</b></span></a>
      ${NAV.map((n) => `<a class="nav" data-nav="${n.href}" href="${n.href}">${icon(n.ic)}${n.label}</a>`).join("")}
      <div class="foot"><a class="nav" data-nav="#/perfil" href="#/perfil">${icon("user")}Perfil e metas</a></div>
    </aside>
    <main class="view" id="view"></main>
    <nav class="tabbar">${NAV.map((n) => `<a data-nav="${n.href}" href="${n.href}">${icon(n.ic, 22)}${n.label}</a>`).join("")}</nav>
  </div>`;
}

function applyTheme() {
  const t = store.get().settings.theme;
  const dark = t === "dark" || (t === "auto" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  document.querySelector('meta[name=theme-color]').content = dark ? "#0D0F15" : "#F7F6F2";
}

const ROUTES = [
  [/^#\/inicio$/, () => renderHome],
  [/^#\/aprender$/, () => renderLearn],
  [/^#\/licao\/([\w-]+)$/, (m) => (v) => renderLesson(v, m[1])],
  [/^#\/praticar\/([\w-]+)$/, (m) => (v) => renderPractice(v, m[1])],
  [/^#\/revisar$/, () => renderReview],
  [/^#\/conversar/, () => renderTalk],
  [/^#\/chat\/([\w-]+)(?:\/([\w-]+))?$/, (m) => (v) => renderChat(v, m[1], m[2])],
  [/^#\/entrevista$/, () => renderInterviewSetup],
  [/^#\/relatorio\/(\d+)$/, (m) => (v) => renderReport(v, +m[1])],
  [/^#\/progresso$/, () => renderProgress],
  [/^#\/perfil$/, () => renderProfile],
  [/^#\/plano/, () => renderPlan],
];

async function route() {
  if (cleanup) { try { cleanup(); } catch (_) { /* ignora */ } cleanup = null; }
  const h = location.hash || "#/inicio";
  const s = store.get();
  // Porta de entrada: conta (ou modo local) e depois o perfil inicial
  if (be.hasBackend() && !be.user() && !be.isLocalMode()) { app.innerHTML = ""; cleanup = renderAuth(app); return; }
  if (!be.hasBackend() && !be.isLocalMode() && !s.profile.onboarded) { app.innerHTML = ""; cleanup = renderAuth(app); return; }
  if (!s.profile.onboarded || h === "#/boas-vindas") { app.innerHTML = ""; cleanup = renderOnboarding(app); return; }
  if (!document.getElementById("view")) shell();
  document.body.classList.toggle("focus", /^#\/(chat|praticar)/.test(h));
  const view = document.getElementById("view");
  let render = renderHome;
  for (const [re, mk] of ROUTES) { const m = h.match(re); if (m) { render = mk(m); break; } }
  document.querySelectorAll("[data-nav]").forEach((a) => {
    const base = a.dataset.nav;
    a.classList.toggle("on", h.startsWith(base) || (base === "#/conversar" && /^#\/(chat|entrevista|relatorio)/.test(h)) || (base === "#/aprender" && /^#\/(licao|praticar)/.test(h)));
  });
  view.scrollTop = 0; window.scrollTo(0, 0);
  cleanup = render(view) || null;
}

store.onEvent((type, d) => {
  if (type === "xp" && d.n >= 5) toast(`+${d.n} XP`, "", "star");
  if (type === "xp" && d.levelUp) setTimeout(() => toast(`Nível ${d.levelUp}!`, "gold", "trophy"), 500);
  if (type === "badge") setTimeout(() => toast(`Conquista: ${d.name}`, "gold", "trophy"), 900);
});
store.subscribe(applyTheme);

window.addEventListener("hashchange", route);
addEventListener("speakin-new-password", () => {
  const { el, close } = sheet(`<div class="col"><h2>Crie sua nova senha</h2><label class="field">Nova senha<input class="input" type="password" id="np" minlength="8" autocomplete="new-password"></label><p class="err" id="er"></p><button class="btn pr block" id="ok">Salvar senha</button></div>`);
  el.querySelector("#ok").onclick = async () => {
    const pw = el.querySelector("#np").value;
    if (pw.length < 8) { el.querySelector("#er").textContent = "A senha precisa ter pelo menos 8 caracteres."; return; }
    try { await be.setNewPassword(pw); close(); toast("Senha alterada!", "", "check"); } catch (e) { el.querySelector("#er").textContent = e.message; }
  };
});
addEventListener("speakin-paywall", (e) => paywallSheet(e.detail.msg));
export const go = (h) => { if (location.hash === h) route(); else location.hash = h; };
window.SpeakIN = { go, route };

(async function boot() {
  applyTheme();
  try { await be.initBackend(); } catch (e) { console.warn("Servidor indisponível; seguindo em modo local.", e); }
  be.onAuth(() => route());
  route();
  if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("sw.js").catch(() => {});
})();
