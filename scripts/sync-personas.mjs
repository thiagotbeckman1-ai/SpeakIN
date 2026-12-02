// Copia as personas do app para a função de IA (mesma fonte de verdade).
// Uso: node scripts/sync-personas.mjs
import { copyFileSync } from "node:fs";
copyFileSync(new URL("../public/app/js/data/personas.js", import.meta.url), new URL("../supabase/functions/speakin-ai/personas.js", import.meta.url));
console.log("personas.js sincronizado em supabase/functions/speakin-ai/");
