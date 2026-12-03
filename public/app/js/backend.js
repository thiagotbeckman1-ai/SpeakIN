// Conta, sincronização e IA. Sem configuração, tudo funciona em modo local/demonstração.
import { CONFIG, HAS_BACKEND } from "./config.js";
import * as store from "./store.js";

let sb = null, session = null;
const authListeners = new Set();

export async function initBackend() {
  if (!HAS_BACKEND) return null;
  const { createClient } = await import("https://esm.sh/@supabase/supabase-js@2.45.4");
  sb = createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY);
  const { data } = await sb.auth.getSession();
  session = data.session;
  sb.auth.onAuthStateChange((_e, s) => {
    if (_e === "PASSWORD_RECOVERY") setTimeout(() => dispatchEvent(new CustomEvent("speakin-new-password")), 300);
    const was = session?.user?.id;
    session = s;
    const now = s?.user?.id;
    if (now === was) return; // renovação de token/foco: não redesenha a tela (apagava o que o aluno digitava)
    if (now) pull();
    authListeners.forEach((f) => f(s));
  });
  if (session) pull();
  return session;
}
export const hasBackend = () => HAS_BACKEND;
export const user = () => session?.user || null;
export const onAuth = (f) => (authListeners.add(f), () => authListeners.delete(f));
export const isLocalMode = () => localStorage.getItem("speakin_local") === "1";
export const setLocalMode = (v) => (v ? localStorage.setItem("speakin_local", "1") : localStorage.removeItem("speakin_local"));

const AUTH_ERR = (m = "") =>
  /rate limit|security purposes/i.test(m) ? "Muitas tentativas. Aguarde alguns minutos e tente de novo."
  : /already|registered/i.test(m) ? "Este e-mail já tem conta. Use Entrar."
  : /invalid login/i.test(m) ? "E-mail ou senha incorretos."
  : /not confirmed/i.test(m) ? "Confirme o seu e-mail pelo link que enviamos e tente de novo."
  : /password/i.test(m) ? "A senha precisa ter pelo menos 8 caracteres."
  : "Não foi possível conectar. Tente de novo em instantes.";

export async function signIn(email, password) {
  const { error } = await sb.auth.signInWithPassword({ email, password });
  if (error) throw new Error(AUTH_ERR(error.message));
}
export async function signUp(email, password, name) {
  const { data, error } = await sb.auth.signUp({ email, password, options: { data: { name }, emailRedirectTo: location.origin + location.pathname } });
  if (error) throw new Error(AUTH_ERR(error.message));
  return !data.session; // true = precisa confirmar o e-mail
}
export async function signInGoogle() {
  const { error } = await sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: location.origin + location.pathname } });
  if (error) throw new Error("Login com Google ainda não ativado. Use e-mail e senha.");
}
export async function resetPassword(email) {
  const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname });
  if (error) throw new Error(AUTH_ERR(error.message));
}
export async function setNewPassword(pw) {
  const { error } = await sb.auth.updateUser({ password: pw });
  if (error) throw new Error(AUTH_ERR(error.message));
}
export async function signOut() { if (sb) await sb.auth.signOut(); session = null; }
export async function deleteAccount() {
  const { error } = await sb.rpc("sp_delete_my_account");
  if (error) throw new Error("Não foi possível excluir a conta agora.");
  await signOut();
}

// ---------- Sincronização (um documento por aluno) ----------
let timer = 0, pulling = false;
async function pull() {
  if (!sb || !session) return;
  pulling = true;
  const { data, error } = await sb.from("sp_state").select("data, updated_at").maybeSingle();
  pulling = false;
  if (error) return;
  const local = store.get();
  if (data && data.data && (data.data.updatedAt || 0) > (local.updatedAt || 0)) store.replaceAll(data.data);
  else push();
}
function push() {
  if (!sb || !session || pulling) return;
  clearTimeout(timer);
  timer = setTimeout(async () => {
    await sb.from("sp_state").upsert({ user_id: session.user.id, data: store.get(), updated_at: new Date().toISOString() });
  }, 2000);
}
store.subscribe(push);

// ---------- Plano e cobrança ----------
export async function myPlan() {
  if (!sb || !session) return null;
  const { data } = await sb.rpc("sp_my_plan");
  return data; // { plan, status, period_end, used_today, used_month, limit_day, limit_month }
}
export async function billing(action, extra = {}) {
  if (!sb || !session) throw new Error("Entre na sua conta para assinar.");
  const { data, error } = await sb.functions.invoke("speakin-billing", { body: { action, ...extra } });
  if (error) {
    let msg = "Não foi possível abrir o pagamento agora.";
    try { const j = await error.context.json(); if (j && j.error) msg = j.error; } catch (_) { /* sem corpo */ }
    throw new Error(msg);
  }
  return data;
}

// ---------- IA ----------
export class AiError extends Error {}
export async function ai(task, payload) {
  if (!sb || !session) throw new AiError("demo");
  const { data, error } = await sb.functions.invoke(CONFIG.AI_FUNCTION, { body: { task, ...payload } });
  if (error) {
    let msg = "A IA não respondeu agora. Tente de novo em instantes.";
    let code = "";
    try { const j = await error.context.json(); if (j && j.error) msg = j.error; code = (j && j.code) || ""; } catch (_) { /* sem corpo */ }
    const e = new AiError(msg); e.code = code; // "limit" ou "pro": abre a tela de planos
    if (code) dispatchEvent(new CustomEvent("speakin-paywall", { detail: { code, msg } }));
    throw e;
  }
  if (data && data.error) throw new AiError(data.error);
  return data;
}
