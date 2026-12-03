// Copia os dados compartilhados do app para as funções do servidor (mesma fonte de verdade).
// Uso: node scripts/sync-personas.mjs
import { copyFileSync } from "node:fs";
const src = (f) => new URL("../public/app/js/data/" + f, import.meta.url);
const fn = (name, f) => new URL(`../supabase/functions/${name}/${f}`, import.meta.url);
copyFileSync(src("personas.js"), fn("speakin-ai", "personas.js"));
copyFileSync(src("plans.js"), fn("speakin-ai", "plans.js"));
copyFileSync(src("plans.js"), fn("speakin-billing", "plans.js"));
console.log("personas.js e plans.js sincronizados nas funções");
