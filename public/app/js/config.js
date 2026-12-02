// ====== CONFIGURAÇÃO (somente chaves PÚBLICAS; nunca coloque chaves secretas aqui) ======
// Sem SUPABASE_URL o app roda em "modo local": tudo salvo neste aparelho e conversas em modo demonstração.
export const CONFIG = {
  SUPABASE_URL: "",
  SUPABASE_ANON_KEY: "",
  AI_FUNCTION: "speakin-ai",
};
export const HAS_BACKEND = !!(CONFIG.SUPABASE_URL && CONFIG.SUPABASE_ANON_KEY);
