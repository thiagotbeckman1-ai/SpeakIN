// Idiomas que o aluno pode estudar. "code" vai para o reconhecimento de voz e para a voz do navegador.
export const LANGUAGES = [
  { id: "en", name: "Inglês", native: "English", short: "EN", color: "#3B5BDB",
    accents: [{ code: "en-US", name: "Americano" }, { code: "en-GB", name: "Britânico" }, { code: "en-AU", name: "Australiano" }] },
  { id: "es", name: "Espanhol", native: "Español", short: "ES", color: "#E8590C",
    accents: [{ code: "es-ES", name: "Espanha" }, { code: "es-MX", name: "México" }, { code: "es-AR", name: "Argentina" }] },
  { id: "fr", name: "Francês", native: "Français", short: "FR", color: "#1C7ED6",
    accents: [{ code: "fr-FR", name: "França" }, { code: "fr-CA", name: "Canadá" }] },
  { id: "de", name: "Alemão", native: "Deutsch", short: "DE", color: "#495057",
    accents: [{ code: "de-DE", name: "Alemanha" }, { code: "de-AT", name: "Áustria" }] },
  { id: "it", name: "Italiano", native: "Italiano", short: "IT", color: "#2B8A3E",
    accents: [{ code: "it-IT", name: "Itália" }] },
  { id: "ja", name: "Japonês", native: "日本語", short: "JA", color: "#C92A2A",
    accents: [{ code: "ja-JP", name: "Japão" }] },
  { id: "zh", name: "Mandarim", native: "中文", short: "ZH", color: "#D9480F",
    accents: [{ code: "zh-CN", name: "China continental" }, { code: "zh-TW", name: "Taiwan" }] },
  { id: "pt", name: "Português (PT)", native: "Português europeu", short: "PT", color: "#087F5B",
    accents: [{ code: "pt-PT", name: "Portugal" }] },
];

export const LEVELS = [
  { id: "A1", name: "Iniciante", desc: "Sei poucas palavras e frases prontas." },
  { id: "A2", name: "Básico", desc: "Me viro em situações simples do dia a dia." },
  { id: "B1", name: "Intermediário", desc: "Converso sobre temas conhecidos, com erros." },
  { id: "B2", name: "Intermediário avançado", desc: "Converso com fluência sobre a maioria dos temas." },
  { id: "C1", name: "Avançado", desc: "Uso o idioma com flexibilidade no trabalho e nos estudos." },
  { id: "C2", name: "Fluente", desc: "Quero refinar nuances, sotaque e estilo." },
];

export const GOALS = [
  { id: "viagem", name: "Viagens", icon: "plane" },
  { id: "carreira", name: "Carreira e entrevistas", icon: "briefcase" },
  { id: "negocios", name: "Reuniões e negócios", icon: "chart" },
  { id: "intercambio", name: "Intercâmbio e estudos", icon: "cap" },
  { id: "conversa", name: "Conversação do dia a dia", icon: "chat" },
  { id: "cultura", name: "Cultura, filmes e livros", icon: "book" },
];

// Português do Brasil não é idioma de estudo, mas pode ser o idioma de uma entrevista com a Victoria.
export const PT_BR = { id: "br", name: "Português (Brasil)", native: "Português", short: "BR", color: "#2B8A3E", accents: [{ code: "pt-BR", name: "Brasil" }] };
export const langById = (id) => (id === "br" ? PT_BR : LANGUAGES.find((l) => l.id === id) || LANGUAGES[0]);
