// Atualização do app (mesmo comportamento do DataPlay):
// aviso "Nova versão disponível" quando há versão nova esperando, e botão "Atualizar o app" no perfil.
import { esc } from "./ui.js";

let reloading = false, requested = false;

export function initUpdates() {
  if (!("serviceWorker" in navigator) || location.protocol === "file:") return;
  // só recarrega quando o aluno pediu a atualização (na 1ª instalação o service worker assume a página sozinho e recarregar apagava o que estava sendo digitado)
  navigator.serviceWorker.addEventListener("controllerchange", () => { if (reloading || !requested) return; reloading = true; location.reload(); });
  navigator.serviceWorker.register("sw.js").then((reg) => {
    const watch = (w) => w && w.addEventListener("statechange", () => { if (w.state === "installed" && navigator.serviceWorker.controller) banner(w); });
    if (reg.waiting && navigator.serviceWorker.controller) banner(reg.waiting);
    reg.addEventListener("updatefound", () => watch(reg.installing));
    // procura versão nova ao voltar para o app e a cada 30 min
    const check = () => reg.update().catch(() => {});
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") check(); });
    setInterval(check, 30 * 60 * 1000);
  }).catch(() => {});
}

function banner(worker) {
  if (document.getElementById("upd-banner")) return;
  const d = document.createElement("div");
  d.id = "upd-banner";
  d.setAttribute("role", "alert");
  d.style.cssText = "position:fixed;left:12px;right:12px;bottom:calc(84px + env(safe-area-inset-bottom));z-index:70;max-width:520px;margin:0 auto;background:var(--ink);color:var(--bg);border-radius:14px;padding:12px 14px;display:flex;gap:10px;align-items:center;box-shadow:var(--shadow)";
  d.innerHTML = `<span style="flex:1;font-size:14px;font-weight:600">${esc("Nova versão do SpeakIN disponível.")}</span>
    <button class="btn ghost sm" style="color:var(--bg);border-color:rgba(255,255,255,.35)" data-later>Depois</button>
    <button class="btn pr sm" data-now>Atualizar</button>`;
  d.querySelector("[data-later]").onclick = () => d.remove();
  d.querySelector("[data-now]").onclick = () => { d.querySelector("[data-now]").textContent = "Atualizando…"; requested = true; worker.postMessage({ type: "SKIP_WAITING" }); };
  document.body.appendChild(d);
}

// Botão "Atualizar o app": busca a versão nova; se não houver service worker esperando, limpa o cache e recarrega.
export async function forceUpdate() {
  const reg = "serviceWorker" in navigator ? await navigator.serviceWorker.getRegistration() : undefined;
  if (reg) {
    await reg.update().catch(() => {});
    const w = reg.waiting || (await new Promise((res) => {
      const inst = reg.installing;
      if (!inst) return res(null);
      const t = setTimeout(() => res(null), 8000);
      inst.addEventListener("statechange", () => { if (inst.state === "installed") { clearTimeout(t); res(reg.waiting || inst); } });
    }));
    if (w && navigator.serviceWorker.controller) { requested = true; w.postMessage({ type: "SKIP_WAITING" }); return; } // controllerchange recarrega
  }
  if ("caches" in window) { const keys = await caches.keys(); await Promise.all(keys.map((k) => caches.delete(k))); }
  location.reload();
}
