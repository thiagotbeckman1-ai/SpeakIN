// Botão grande de microfone com medidor de volume e dicas. Mesmo comportamento no chat e nos exercícios.
import { Mic, canListen } from "./speech.js";
import { icon } from "./icons.js";
import { levelBars, setLevel } from "./ui.js";

const IOS_HINT = "No iPhone/iPad, toque na caixa de texto e use o microfone do teclado: o que você falar vira texto. É grátis e funciona bem.";

// opts: { lang, idleLabel, recLabel, onText(texto parcial/total), onDone(texto final) }
export function micControl(host, opts) {
  host.innerHTML = `<div class="micwrap">
    <button type="button" class="micbtn">${icon("mic", 19, 2.2)}<span>${opts.idleLabel || "Toque para falar"}</span></button>
    ${levelBars()}
    <p class="michint"></p>
  </div>`;
  const btn = host.querySelector(".micbtn"), lvl = host.querySelector(".level"), hint = host.querySelector(".michint");
  let last = "";
  const setHint = (t, cls = "") => { hint.textContent = t; hint.className = "michint " + cls; };
  if (!canListen()) {
    const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    setHint(ios ? IOS_HINT : "Para falar, abra no Google Chrome ou no Microsoft Edge. Você também pode digitar.", "warn");
    btn.disabled = true; btn.style.opacity = .5;
    return { stop() {}, available: false };
  }
  const mic = new Mic({
    lang: opts.lang,
    onText: (t) => { last = t; opts.onText && opts.onText(t); },
    onLevel: (v) => setLevel(lvl, v),
    onHint: (t) => setHint(t, t ? "warn" : ""),
    onError: (m) => setHint(m === "ios" ? IOS_HINT : m === "unsupported" ? "Este navegador não faz ditado. Use o Chrome ou o Edge." : m, "err"),
    onState: (on) => {
      btn.classList.toggle("rec", on);
      btn.innerHTML = on ? `${icon("stop", 18, 2.4)}<span>${opts.recLabel || "Toque para enviar"}</span>` : `${icon("mic", 19, 2.2)}<span>${opts.idleLabel || "Toque para falar"}</span>`;
      if (on) setHint("Ouvindo… fale com calma. O texto aparece enquanto você fala.");
      else { setHint(""); const t = last.trim(); last = ""; if (t) opts.onDone && opts.onDone(t); }
    },
  });
  btn.addEventListener("click", () => (mic.on ? mic.stop() : (last = "", mic.start())));
  return { stop: () => mic.stop(), available: true, get on() { return mic.on; } };
}
