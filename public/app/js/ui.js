import { icon } from "./icons.js";
import { langById } from "./data/languages.js";

export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

export const initials = (name) => name.replace(/^(Rei|King)\s+/, "").split(/\s+/).filter((w) => /^[A-ZÀ-Ú]/.test(w)).slice(0, 2).map((w) => w[0]).join("");
export const PHOTOS = new Set(["vangogh","davinci","seneca","curie","salomao","cleopatra","shakespeare","napoleao","santosdumont","lovelace","tesla","mozart","marcopolo","socrates","darwin","sophia","marcus","emma","kenji","victoria","lucas","priya"]);
export function avatar(p, size = "", base = "") {
  const hist = p.kind === "historical";
  if (PHOTOS.has(p.id)) return `<div class="av photo ${size}" aria-hidden="true"><img src="${base}img/personas/${p.id}.jpg" alt="" loading="lazy"></div>`;
  return `<div class="av ${hist ? "hist" : ""} ${size}" style="--h:${p.hue || 250}" aria-hidden="true">${esc(initials(p.name))}</div>`;
}
export function langBadge(id) {
  const l = langById(id);
  return `<span class="lang-badge" style="background:${l.color}">${l.short}</span>`;
}

export function toast(text, kind = "", ic = "") {
  let box = $(".toasts");
  if (!box) { box = document.createElement("div"); box.className = "toasts"; document.body.appendChild(box); }
  const t = document.createElement("div");
  t.className = "toast " + kind;
  t.innerHTML = (ic ? icon(ic, 16, 2.2) : "") + esc(text);
  box.appendChild(t);
  setTimeout(() => t.remove(), 2600);
}

// Folha modal. Devolve o elemento para ligar eventos; close() fecha.
export function sheet(html, { onClose } = {}) {
  const bg = document.createElement("div");
  bg.className = "sheet-bg";
  bg.innerHTML = `<div class="sheet" role="dialog" aria-modal="true">${html}</div>`;
  const close = () => { bg.remove(); onClose && onClose(); };
  bg.addEventListener("click", (e) => { if (e.target === bg || e.target.closest("[data-close]")) close(); });
  document.body.appendChild(bg);
  return { el: bg.firstElementChild, close };
}

export const loading = (msg = "Carregando…") => `<div class="col" style="align-items:center;padding:60px 0;gap:14px"><div class="spinner"></div><p class="mut small">${esc(msg)}</p></div>`;

export function backBar(title, href = "#/inicio", right = "") {
  return `<div class="topbar"><div class="row"><a class="iconbtn" href="${href}" aria-label="Voltar">${icon("back")}</a><h1 style="font-size:20px">${esc(title)}</h1></div>${right}</div>`;
}

// Barras do medidor de volume do microfone
export const levelBars = (n = 9) => `<div class="level">${"<i></i>".repeat(n)}</div>`;
export function setLevel(el, v) {
  if (!el) return;
  const bars = el.children, n = bars.length;
  el.classList.toggle("live", v > 0.04);
  for (let i = 0; i < n; i++) {
    const center = 1 - Math.abs(i - (n - 1) / 2) / ((n - 1) / 2);
    bars[i].style.height = Math.max(4, Math.round(18 * v * (0.45 + 0.55 * center) * 1.6)) + "px";
  }
}
