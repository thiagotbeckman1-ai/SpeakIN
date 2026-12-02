// Estado do aluno: perfil, metas, XP, sequência, conquistas, revisão espaçada e conversas.
// Fica no aparelho (localStorage) e, com conta, é sincronizado com o servidor.
const KEY = "speakin_state_v1";
const listeners = new Set();

export const today = (d = new Date()) => {
  const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return z.toISOString().slice(0, 10);
};
const daysBetween = (a, b) => Math.round((new Date(b) - new Date(a)) / 86400000);

const fresh = () => ({
  v: 1,
  updatedAt: 0,
  profile: {
    name: "", lang: "en", accent: "en-US", level: "A2", goals: [], deadline: "", deadlineLabel: "",
    days: [1, 2, 3, 4, 5], minutes: 20, time: "19:00", onboarded: false,
  },
  settings: { translation: true, autoSpeak: true, rate: 1, theme: "light", autoSend: true },
  xp: 0,
  streak: { count: 0, best: 0, last: "" },
  history: {}, // "AAAA-MM-DD": xp do dia
  lessons: {}, // id: { done: n, best: % }
  srs: {}, // chave: { lang, text, reading, br, box, due }
  chats: {}, // personaId|lang: [{ role, text, tr, corr }]
  interviews: [], // relatórios da Victoria
  stats: { answers: 0, correct: 0, messages: 0, reviews: 0, spoken: 0, personas: [] },
  badges: [],
});

let state = load();

function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && s.v === 1) {
      const f = fresh();
      return { ...f, ...s, profile: { ...f.profile, ...s.profile }, settings: { ...f.settings, ...s.settings }, stats: { ...f.stats, ...s.stats } };
    }
  } catch (_) { /* estado corrompido: recomeça */ }
  return fresh();
}

export const get = () => state;
export function set(mut, { silent = false } = {}) {
  mut(state);
  state.updatedAt = Date.now();
  localStorage.setItem(KEY, JSON.stringify(state));
  if (!silent) listeners.forEach((f) => f(state));
}
export const subscribe = (f) => (listeners.add(f), () => listeners.delete(f));
export function replaceAll(s) {
  const f = fresh();
  state = { ...f, ...s, profile: { ...f.profile, ...s.profile }, settings: { ...f.settings, ...s.settings }, stats: { ...f.stats, ...s.stats } };
  localStorage.setItem(KEY, JSON.stringify(state));
  listeners.forEach((fn) => fn(state));
}
export function resetAll() { localStorage.removeItem(KEY); state = fresh(); listeners.forEach((f) => f(state)); }

// ---------- Gamificação ----------
export const XP = { correct: 5, lesson: 20, message: 3, review: 2, interview: 50, spoken: 4 };
export const levelOf = (xp) => Math.floor(Math.sqrt(xp / 40)) + 1;
export const levelFloor = (lv) => 40 * (lv - 1) ** 2;
export const dailyGoal = () => Math.max(20, Math.round(state.profile.minutes * 3)); // ~3 XP por minuto de estudo
export const todayXp = () => state.history[today()] || 0;

export function addXp(n, reason) {
  const before = levelOf(state.xp);
  set((s) => {
    const t = today();
    s.xp += n;
    s.history[t] = (s.history[t] || 0) + n;
    // sequência: conta o dia na primeira atividade
    if (s.streak.last !== t) {
      const gap = s.streak.last ? daysBetween(s.streak.last, t) : 99;
      s.streak.count = gap === 1 ? s.streak.count + 1 : 1;
      s.streak.best = Math.max(s.streak.best, s.streak.count);
      s.streak.last = t;
    }
  });
  const after = levelOf(state.xp);
  checkBadges();
  emit("xp", { n, reason, levelUp: after > before ? after : 0 });
}

// A sequência só vale se estudou hoje ou ontem.
export function liveStreak() {
  const s = state.streak;
  if (!s.last) return 0;
  return daysBetween(s.last, today()) <= 1 ? s.count : 0;
}

export const BADGES = [
  { id: "first_lesson", name: "Primeiro passo", desc: "Concluiu a primeira lição.", test: (s) => Object.keys(s.lessons).length >= 1 },
  { id: "streak3", name: "Ritmo", desc: "3 dias seguidos estudando.", test: (s) => s.streak.best >= 3 },
  { id: "streak7", name: "Semana completa", desc: "7 dias seguidos.", test: (s) => s.streak.best >= 7 },
  { id: "streak30", name: "Hábito formado", desc: "30 dias seguidos.", test: (s) => s.streak.best >= 30 },
  { id: "talker", name: "Boa de papo", desc: "Enviou 50 mensagens.", test: (s) => s.stats.messages >= 50 },
  { id: "time_traveler", name: "Viajante do tempo", desc: "Conversou com 5 personagens históricos.", test: (s) => s.stats.personas.filter((p) => p.h).length >= 5 },
  { id: "interview1", name: "Primeira entrevista", desc: "Concluiu uma entrevista com a Victoria.", test: (s) => s.interviews.length >= 1 },
  { id: "interview80", name: "Contratável", desc: "Tirou 80+ em uma entrevista.", test: (s) => s.interviews.some((i) => (i.report?.overall_score || 0) >= 80) },
  { id: "traveler", name: "Mochileiro", desc: "Concluiu todas as lições de viagem.", test: (s) => ["aeroporto", "hotel", "restaurante", "direcoes", "compras", "transporte", "emergencia"].every((id) => s.lessons[id]) },
  { id: "speaker", name: "Voz ativa", desc: "Acertou 25 exercícios falando.", test: (s) => s.stats.spoken >= 25 },
  { id: "reviewer", name: "Memória de elefante", desc: "100 revisões de palavras.", test: (s) => s.stats.reviews >= 100 },
  { id: "xp1000", name: "Mil XP", desc: "Acumulou 1.000 XP.", test: (s) => s.xp >= 1000 },
];

function checkBadges() {
  const got = BADGES.filter((b) => !state.badges.includes(b.id) && b.test(state));
  if (!got.length) return;
  set((s) => { s.badges.push(...got.map((b) => b.id)); });
  got.forEach((b) => emit("badge", b));
}
export const stat = (k, n = 1) => { set((s) => { s.stats[k] = (s.stats[k] || 0) + n; }, { silent: true }); checkBadges(); };
export function notePersona(id, historical) {
  if (state.stats.personas.some((p) => p.id === id)) return;
  set((s) => { s.stats.personas.push({ id, h: !!historical }); }, { silent: true });
  checkBadges();
}

// ---------- Revisão espaçada (Leitner, 5 caixas) ----------
const BOX_DAYS = [0, 1, 3, 7, 16, 35];
const srsKey = (lang, text) => lang + "|" + text.toLowerCase();
export function addCard(lang, text, br, reading = "") {
  if (!text || !br) return;
  const k = srsKey(lang, text);
  if (state.srs[k]) return;
  set((s) => { s.srs[k] = { lang, text, br, reading, box: 1, due: today() }; }, { silent: true });
}
export const dueCards = (lang) => Object.entries(state.srs).filter(([, c]) => c.lang === lang && c.due <= today()).map(([k, c]) => ({ k, ...c }));
export const allCards = (lang) => Object.values(state.srs).filter((c) => c.lang === lang);
export function gradeCard(k, ok) {
  set((s) => {
    const c = s.srs[k]; if (!c) return;
    c.box = ok ? Math.min(5, c.box + 1) : 1;
    const d = new Date(); d.setDate(d.getDate() + (ok ? BOX_DAYS[c.box] : 0));
    c.due = today(d);
    s.stats.reviews += 1;
  }, { silent: true });
}

// ---------- Plano semanal a partir das metas ----------
const DOW = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
export function weekPlan() {
  const p = state.profile, g = p.goals;
  const pool = [];
  if (g.includes("viagem")) pool.push({ k: "lesson", label: "Lição de viagem + exercícios", to: "#/aprender" }, { k: "scene", label: "Cena de viagem com Lucas", to: "#/chat/lucas" });
  if (g.includes("carreira")) pool.push({ k: "interview", label: "Entrevista simulada com Victoria", to: "#/entrevista" });
  if (g.includes("negocios")) pool.push({ k: "chat", label: "Reunião simulada com Kenji", to: "#/chat/kenji" });
  if (g.includes("intercambio")) pool.push({ k: "chat", label: "Gramática com Emma", to: "#/chat/emma" });
  if (g.includes("cultura")) pool.push({ k: "hist", label: "Conversa com um personagem histórico", to: "#/conversar?t=historicos" });
  pool.push({ k: "chat", label: "Conversa livre com Sophia", to: "#/chat/sophia" }, { k: "pron", label: "Pronúncia com Marcus", to: "#/chat/marcus" }, { k: "lesson", label: "Nova lição + exercícios", to: "#/aprender" });
  const days = [...p.days].sort();
  return days.map((d, i) => ({
    dow: d, name: DOW[d],
    items: [{ label: "Revisão de palavras (5 min)", to: "#/revisar" }, pool[i % pool.length]],
  }));
}
export const DOW_NAMES = DOW;

export function deadlineDays() {
  const d = state.profile.deadline;
  if (!d) return null;
  return daysBetween(today(), d);
}

// ---------- Eventos de interface (toasts de XP e conquistas) ----------
const evts = new Set();
export const onEvent = (f) => (evts.add(f), () => evts.delete(f));
const emit = (type, data) => evts.forEach((f) => f(type, data));
