// Service worker do SpeakIN: abre sem internet (lições, exercícios e revisão funcionam offline).
// Ao publicar uma versão nova, aumente VERSION.
const VERSION = "speakin-v10";
const SHELL = [
  "./", "index.html", "app.css", "manifest.webmanifest", "icons/favicon.png", "icons/logo.png", "icons/logo.svg", "icons/icon-192.png",
  "js/main.js", "js/update.js", "js/config.js", "js/store.js", "js/backend.js", "js/speech.js", "js/micui.js", "js/ui.js", "js/icons.js", "js/demo.js",
  "js/data/languages.js", "js/data/lessons.js", "js/data/personas.js",
  "js/views/home.js", "js/views/learn.js", "js/views/chat.js", "js/views/profile.js", "js/views/plan.js", "js/data/plans.js",
];

self.addEventListener("install", (e) => {
  // A versão nova espera o aluno tocar em "Atualizar" (aviso no app), como no DataPlay.
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)));
});
self.addEventListener("message", (e) => { if (e.data && e.data.type === "SKIP_WAITING") self.skipWaiting(); });
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET") return;
  // Servidor (login, dados, IA): sempre rede, nunca cache.
  if (/supabase\.co$/.test(url.hostname) || url.pathname.includes("/functions/")) return;
  const sameOrigin = url.origin === location.origin;
  const isFont = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname) || url.hostname === "esm.sh";
  if (!sameOrigin && !isFont) return;
  // Rede primeiro (pega versões novas); cache como plano B sem internet.
  e.respondWith(
    fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req).then((r) => r || (req.mode === "navigate" ? caches.match("index.html") : Response.error())))
  );
});
