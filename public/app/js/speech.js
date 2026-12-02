// Voz sem custo: ditado e leitura em voz alta do próprio navegador. Nenhum áudio vai ao servidor.
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const isIOS = () => /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
export const canListen = () => !!SR && !isIOS();
export const canSpeak = () => "speechSynthesis" in window;

export const MIC_ERR = {
  "not-allowed": "O navegador bloqueou o microfone. Toque no cadeado ao lado do endereço do site, permita o Microfone e tente de novo.",
  "service-not-allowed": "Este navegador não liberou o ditado. Use o Chrome ou o Edge, ou o microfone do teclado do celular.",
  "audio-capture": "Nenhum microfone encontrado. Confira se ele está conectado e selecionado.",
  "network": "O ditado do navegador não conseguiu conectar. Confira a internet ou use o Chrome/Edge.",
  "language-not-supported": "Este navegador não reconhece fala neste idioma. Use o Chrome ou o Edge atualizados.",
};

// ---------- Leitura em voz alta ----------
let voices = [];
const loadVoices = () => { voices = canSpeak() ? speechSynthesis.getVoices() : []; };
if (canSpeak()) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }

const FEMALE = /female|woman|samantha|victoria|karen|moira|tessa|fiona|zira|aria|jenny|sonia|libby|natasha|paulina|monica|helena|amelie|anna|alice|kyoko|ting|mei|joana|luciana|google uk english female|elsa|denise|hortense|seraphina|elvira|isabella|nanami|xiaoxiao/i;
const MALE = /male|man|daniel|alex|fred|thomas|david|mark|guy|ryan|george|james|jorge|diego|juan|pablo|henri|claude|paul|stefan|conrad|luca|cosimo|otoya|keita|kangkang|yunxi|duarte|google uk english male|william|brian|christopher|eric/i;

function pickVoice(lang, gender) {
  const base = lang.slice(0, 2);
  const exact = voices.filter((v) => v.lang.replace("_", "-").toLowerCase() === lang.toLowerCase());
  const pool = exact.length ? exact : voices.filter((v) => v.lang.toLowerCase().startsWith(base));
  if (!pool.length) return null;
  const want = gender === "m" ? MALE : FEMALE, avoid = gender === "m" ? FEMALE : MALE;
  const natural = (v) => /natural|neural|online|premium|enhanced|google/i.test(v.name);
  const score = (v) => (want.test(v.name) ? 4 : 0) - (avoid.test(v.name) && !want.test(v.name) ? 3 : 0) + (natural(v) ? 2 : 0) + (v.localService ? 0 : 1);
  return [...pool].sort((a, b) => score(b) - score(a))[0];
}

export function speak(text, { lang = "en-US", gender = "f", rate = 1, pitch = 1, onend } = {}) {
  if (!canSpeak() || !text) { onend && onend(); return; }
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang;
  const v = pickVoice(lang, gender);
  if (v) u.voice = v;
  u.rate = rate; u.pitch = pitch;
  if (onend) { u.onend = onend; u.onerror = onend; }
  speechSynthesis.speak(u);
}
export const stopSpeaking = () => canSpeak() && speechSynthesis.cancel();

// ---------- Ditado ----------
// Mic: liga/desliga. Mantém o texto já ouvido quando o navegador encerra a sessão após silêncio.
export class Mic {
  constructor({ lang, onText, onLevel, onState, onError, onHint }) {
    Object.assign(this, { lang, onText, onLevel, onState, onError, onHint });
    this.on = false; this.heard = ""; this.audio = null; this.rec = null;
  }
  async start() {
    if (this.on) return;
    if (!canListen()) { this.onError?.(isIOS() ? "ios" : "unsupported"); return; }
    let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); }
    catch (x) { this.onError?.(MIC_ERR[x && x.name === "NotFoundError" ? "audio-capture" : "not-allowed"]); return; }
    this.meter(stream);
    this.on = true; this.heard = ""; this.gotText = false;
    this.onState?.(true);
    this.begin();
  }
  meter(stream) {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)(), an = ctx.createAnalyser();
      an.fftSize = 512; ctx.createMediaStreamSource(stream).connect(an);
      const buf = new Uint8Array(an.fftSize), a = { stream, ctx, raf: 0, tm: 0, peak: 0 };
      this.audio = a;
      const loop = () => {
        an.getByteTimeDomainData(buf);
        let m = 0; for (const v of buf) m = Math.max(m, Math.abs(v - 128));
        const l = Math.min(1, m / 50); a.peak = Math.max(a.peak, l);
        this.onLevel?.(l); a.raf = requestAnimationFrame(loop);
      };
      loop();
      a.tm = setTimeout(() => {
        if (this.gotText || !this.on) return;
        this.onHint?.(a.peak < 0.08
          ? "Não estou recebendo som. Confira se o microfone certo está selecionado (no Chrome: ícone de microfone na barra de endereço)."
          : "Estou ouvindo som, mas não reconheci palavras. Fale mais perto do microfone, com calma.");
      }, 8000);
    } catch (_) { stream.getTracks().forEach((t) => t.stop()); }
  }
  begin() {
    const r = new SR(), prefix = this.heard ? this.heard + " " : "";
    r.lang = this.lang; r.continuous = true; r.interimResults = true; r.maxAlternatives = 1;
    let session = "";
    r.onresult = (e) => {
      let t = ""; for (let i = 0; i < e.results.length; i++) t += e.results[i][0].transcript;
      session = t;
      if (t.trim()) { this.gotText = true; this.onHint?.(""); }
      this.onText?.((prefix + t).replace(/\s+/g, " ").trim());
    };
    r.onerror = (e) => {
      if (e.error === "aborted" || e.error === "no-speech") return;
      this.stop(); this.onError?.(MIC_ERR[e.error] || "Erro no ditado: " + e.error);
    };
    r.onend = () => {
      this.heard = (prefix + session).trim();
      if (this.on) { try { this.begin(); return; } catch (_) { /* cai no stop */ } }
      this.cleanup();
    };
    this.rec = r;
    try { r.start(); } catch (_) { this.stop(); this.onError?.("Não foi possível iniciar o ditado."); }
  }
  stop() {
    const was = this.on;
    this.on = false;
    try { this.rec && this.rec.stop(); } catch (_) { /* já parado */ }
    this.cleanup();
    if (was) this.onState?.(false);
  }
  cleanup() {
    const a = this.audio; this.audio = null;
    if (!a) return;
    cancelAnimationFrame(a.raf); clearTimeout(a.tm);
    a.stream.getTracks().forEach((t) => t.stop());
    a.ctx.close().catch(() => {});
    this.onLevel?.(0);
  }
}

// ---------- Comparação para exercícios de pronúncia ----------
const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\p{L}\p{N}\s]/gu, " ").replace(/\s+/g, " ").trim();
function lev(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
// Nota 0–100 e quais palavras do alvo foram reconhecidas. Japonês e chinês comparam por caractere.
export function similarity(target, said, lang) {
  const cjk = lang === "ja" || lang === "zh";
  const A = cjk ? [...norm(target).replace(/\s/g, "")] : norm(target).split(" ");
  const B = cjk ? [...norm(said).replace(/\s/g, "")] : norm(said).split(" ");
  if (!B.join("")) return { score: 0, words: A.map((w) => ({ w, ok: false })) };
  const score = Math.max(0, Math.round(100 * (1 - lev(A, B) / Math.max(A.length, B.length))));
  const words = A.map((w) => ({ w, ok: B.some((b) => b === w || (!cjk && w.length > 3 && lev([...w], [...b]) <= 1)) }));
  return { score, words };
}
export const sameAnswer = (a, b) => norm(a) === norm(b);
export const closeAnswer = (a, b) => { const x = norm(a), y = norm(b); return x === y || (y.length > 4 && lev([...x], [...y]) <= 1); };
