// ====== CONFIGURAÇÃO (somente chaves PÚBLICAS; nunca coloque chaves secretas aqui) ======
// Sem SUPABASE_URL o app roda em "modo local": tudo salvo neste aparelho e conversas em modo demonstração.
export const CONFIG = {
  SUPABASE_URL: "https://gctpgrkmdjsraiqazvup.supabase.co",
  SUPABASE_ANON_KEY: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdjdHBncmttZGpzcmFpcWF6dnVwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYyMjMzMzQsImV4cCI6MjExMTc5OTMzNH0.mdUy0BBUWP3HVm9jlEKSb-IZVlWTB3ruADrnhXTYi4o",
  AI_FUNCTION: "speakin-ai",
};
export const HAS_BACKEND = !!(CONFIG.SUPABASE_URL && CONFIG.SUPABASE_ANON_KEY);
