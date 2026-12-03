// Edge Function "speakin-ai": conversas com tutores e personagens, entrevista da Victoria,
// relatório da entrevista e lições sob medida. Valida o usuário, aplica cota diária e chama a Anthropic.
// Segredos (painel do Supabase > Edge Functions > Secrets): ANTHROPIC_API_KEY.
// Opcionais: AI_MODEL_CHAT (padrão claude-sonnet-5-5) e AI_MODEL_REPORT (padrão claude-opus-5-5). Limites por plano em plans.js.
import Anthropic from "npm:@anthropic-ai/sdk";
import { createClient } from "npm:@supabase/supabase-js@2";
import { personaById } from "./personas.js";
import { LIMITS } from "./plans.js";
import { CHAT_SCHEMA, OPENING, REPORT_SCHEMA, LESSON_SCHEMA, chatSystem, reportSystem, lessonSystem, LANG, type ChatReq } from "./prompts.ts";

const MODEL_CHAT = Deno.env.get("AI_MODEL_CHAT") || "claude-sonnet-5-5";
const MODEL_REPORT = Deno.env.get("AI_MODEL_REPORT") || "claude-opus-5-5";
const anthropic = new Anthropic();
const admin = () => createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });

async function userId(req: Request): Promise<string | null> {
  const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (!token) return null;
  const { data, error } = await admin().auth.getUser(token);
  return error || !data.user ? null : data.user.id;
}

// Uma chamada à IA com resposta em JSON validado pelo esquema.
async function ask(model: string, system: string, messages: Anthropic.Beta.BetaMessageParam[], schema: Record<string, unknown>, effort: "low" | "medium", maxTokens: number) {
  const res = await anthropic.beta.messages.create({
    model,
    max_tokens: maxTokens,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    cache_control: { type: "ephemeral" },
    output_config: { effort, format: { type: "json_schema", schema } },
    system,
    messages,
  });
  if (res.stop_reason === "refusal") throw new UserError("Não consigo responder a isso. Vamos seguir com outro assunto?");
  if (res.stop_reason === "max_tokens") throw new Error("max_tokens");
  const text = res.content.filter((b) => b.type === "text").map((b) => (b as { text: string }).text).join("");
  return JSON.parse(text);
}
class UserError extends Error {}

// Histórico vindo do app: só texto, tamanho limitado, sempre começando e terminando com o aluno.
function history(raw: unknown, max = 24): Anthropic.Beta.BetaMessageParam[] {
  const list = Array.isArray(raw) ? raw.slice(-max) : [];
  const msgs = list
    .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .map((m) => ({ role: m.role as "user" | "assistant", content: String(m.content).slice(0, 1500) }));
  if (!msgs.length || msgs[0].role !== "user") msgs.unshift({ role: "user", content: OPENING });
  if (msgs[msgs.length - 1].role !== "user") msgs.push({ role: "user", content: "[The student is listening. Continue naturally with one short turn.]" });
  return msgs;
}

function validChat(b: Record<string, unknown>): ChatReq {
  const r = b as unknown as ChatReq;
  if (!personaById(String(r.persona))) throw new UserError("Personagem desconhecido.");
  if (!LANG[String(r.lang)]) throw new UserError("Idioma não suportado.");
  if (!/^[A-C][12]$/.test(String(r.level))) r.level = "B1";
  return r;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "Método não permitido." }, 405);

  const uid = await userId(req);
  if (!uid) return json({ error: "Entre na sua conta para conversar com a IA." }, 401);

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return json({ error: "Pedido inválido." }, 400); }
  const task = String(body.task || "");
  if (!["chat", "report", "lesson"].includes(task)) return json({ error: "Tarefa desconhecida." }, 400);

  const db = admin();
  const { data: q, error: qErr } = await db.rpc("sp_take_quota_plan", { p_user: uid, p_free_day: LIMITS.freeDay, p_pro_day: LIMITS.proDay, p_pro_month: LIMITS.proMonth });
  if (qErr || !q) return json({ error: "Serviço indisponível agora. Tente de novo em instantes." }, 503);
  if (!q.pro && task !== "chat") {
    if (q.ok) await db.rpc("sp_refund_quota", { p_user: uid });
    return json({ code: "pro", error: task === "report" ? "A avaliação com nota da Victoria faz parte do SpeakIN Pro." : "Lições sob medida fazem parte do SpeakIN Pro." }, 402);
  }
  if (!q.ok) return json({ code: "limit", error: q.pro
    ? (q.reason === "month"
      ? `Você chegou ao limite de uso justo do mês (${LIMITS.proMonth} conversas). Ele renova no dia 1º.`
      : `Você usou as ${LIMITS.proDay} conversas de hoje. Amanhã tem mais!`)
    : `Você usou as ${LIMITS.freeDay} conversas grátis de hoje. Assine o Pro para conversar até ${LIMITS.proDay} vezes por dia.` }, 429);
  const left = q.left_day;

  try {
    if (task === "chat") {
      const r = validChat(body);
      const out = await ask(MODEL_CHAT, chatSystem(r), history(r.messages), CHAT_SCHEMA, "low", 2000);
      const c = out.correction;
      return json({
        reply: out.reply, translation: out.translation, tip: out.tip || "",
        correction: c && c.needed && c.corrected ? { original: c.original, corrected: c.corrected, explanation: c.explanation } : null,
        new_words: Array.isArray(out.new_words) ? out.new_words.slice(0, 4) : [],
        interview_done: !!out.interview_done && r.persona === "victoria",
        left,
      });
    }
    if (task === "report") {
      const r = validChat(body);
      if (r.persona !== "victoria" || !r.interview) throw new UserError("Avaliação disponível só para entrevistas.");
      const transcript = (Array.isArray(r.messages) ? r.messages.slice(-60) : [])
        .map((m) => `${m.role === "user" ? "CANDIDATE" : "RECRUITER"}: ${String(m.content).slice(0, 1500)}`).join("\n\n");
      const out = await ask(MODEL_REPORT, reportSystem(r), [{ role: "user", content: `<transcript>\n${transcript}\n</transcript>\nWrite the evaluation now.` }], REPORT_SCHEMA, "medium", 8000);
      const clamp = (n: unknown) => Math.max(0, Math.min(100, Math.round(Number(n) || 0)));
      out.overall_score = clamp(out.overall_score);
      out.competencies = (out.competencies || []).map((x: { score: unknown }) => ({ ...x, score: clamp(x.score) }));
      if (out.language) for (const k of ["fluency", "grammar", "vocabulary"]) out.language[k] = clamp(out.language[k]);
      return json(out);
    }
    // lesson
    const lang = String(body.lang), topic = String(body.topic || "").slice(0, 80).trim();
    if (!LANG[lang] || lang === "br") throw new UserError("Idioma não suportado.");
    if (topic.length < 3) throw new UserError("Escreva o tema da lição.");
    const level = /^[A-C][12]$/.test(String(body.level)) ? String(body.level) : "B1";
    const out = await ask(MODEL_CHAT, lessonSystem(lang, String(body.accent || ""), level), [{ role: "user", content: `<topic>${topic}</topic>` }], LESSON_SCHEMA, "low", 3000);
    return json({ title: out.title, words: (out.words || []).slice(0, 10), phrases: (out.phrases || []).slice(0, 6) });
  } catch (e) {
    await db.rpc("sp_refund_quota", { p_user: uid });
    if (e instanceof UserError) return json({ error: e.message }, 400);
    if (e instanceof Anthropic.RateLimitError) return json({ error: "Muita gente conversando agora. Tente de novo em alguns segundos." }, 503);
    if (e instanceof Anthropic.APIError) { console.error("anthropic", e.status, e.message); return json({ error: "A IA não respondeu agora. Tente de novo em instantes." }, 502); }
    console.error("speakin-ai", e);
    return json({ error: "Algo deu errado. Tente de novo." }, 500);
  }
});
