// Respostas de exemplo para o modo demonstração (sem servidor de IA configurado).
// Deixam claro que são exemplos; com a conta ativada, a IA responde de verdade.
const HI = {
  en: (n) => [`Hi! I'm ${n}. How are you today?`, `Oi! Eu sou ${n}. Como você está hoje?`],
  es: (n) => [`¡Hola! Soy ${n}. ¿Cómo estás hoy?`, `Oi! Eu sou ${n}. Como você está hoje?`],
  fr: (n) => [`Bonjour ! Je suis ${n}. Comment ça va aujourd'hui ?`, `Olá! Eu sou ${n}. Como vai hoje?`],
  de: (n) => [`Hallo! Ich bin ${n}. Wie geht es dir heute?`, `Olá! Eu sou ${n}. Como você está hoje?`],
  it: (n) => [`Ciao! Sono ${n}. Come stai oggi?`, `Oi! Eu sou ${n}. Como você está hoje?`],
  ja: (n) => [`こんにちは！${n}です。今日の調子はどうですか？`, `Olá! Eu sou ${n}. Como você está hoje?`],
  zh: (n) => [`你好！我是${n}。你今天怎么样？`, `Olá! Eu sou ${n}. Como você está hoje?`],
  pt: (n) => [`Olá! Sou ${n}. Como estás hoje?`, `Olá! Eu sou ${n}. Como você está hoje?`],
};

const EN_OPEN = {
  sophia: ["Hello! I'm Sophia. I'm so happy to meet you! Tell me, what did you do this morning?", "Olá! Eu sou a Sophia. Que bom te conhecer! Me conta, o que você fez hoje de manhã?"],
  marcus: ["Hey there, I'm Marcus! Let's warm up your voice. Repeat after me: 'I think three free throws are enough.'", "E aí, eu sou o Marcus! Vamos aquecer a voz. Repita: 'I think three free throws are enough.'"],
  emma: ["Hej! I'm Emma. Grammar is just a map for saying what you mean. What did you do last weekend?", "Oi! Eu sou a Emma. Gramática é só um mapa para dizer o que você quer. O que você fez no último fim de semana?"],
  kenji: ["Good afternoon, I'm Kenji. Let's imagine our weekly team meeting. Could you give me a quick status update on your project?", "Boa tarde, eu sou o Kenji. Vamos imaginar nossa reunião semanal. Pode me dar uma atualização rápida do seu projeto?"],
  lucas: ["Bonjour, I'm Lucas! Imagine we just landed in New York. First stop: passport control. Ready?", "Bonjour, eu sou o Lucas! Imagine que acabamos de pousar em Nova York. Primeira parada: imigração. Pronto?"],
  priya: ["Hi, I'm Priya! Let's do a quick stand-up. What did you work on yesterday, and is anything blocking you?", "Oi, eu sou a Priya! Vamos fazer uma daily rápida. No que você trabalhou ontem e tem algo te bloqueando?"],
  victoria: ["Good morning, I'm Victoria Hayes. Thank you for joining today. To start, could you tell me a little about yourself and your career so far?", "Bom dia, eu sou Victoria Hayes. Obrigada por participar hoje. Para começar, pode me contar um pouco sobre você e sua carreira até aqui?"],
  einstein: ["Ah, a visitor! Come in, come in, mind the papers on the floor. I'm Albert. Tell me, what are you curious about today?", "Ah, uma visita! Entre, entre, cuidado com os papéis no chão. Eu sou o Albert. Me diga, sobre o que você está curioso hoje?"],
  curie: ["Good day. I am Marie Curie. Forgive my hands, they are stained from the laboratory. What brings you here?", "Bom dia. Eu sou Marie Curie. Perdoe minhas mãos, estão manchadas do laboratório. O que traz você aqui?"],
  davinci: ["Welcome, friend! I am Leonardo, from Vinci. I was sketching the wings of a bird. Do you also wonder how they fly?", "Bem-vindo, amigo! Sou Leonardo, de Vinci. Estava desenhando as asas de um pássaro. Você também se pergunta como eles voam?"],
  seneca: ["Greetings, friend. I am Seneca. Tell me, how do you spend your time? It is the only thing truly ours.", "Saudações, amigo. Sou Sêneca. Diga-me, como você gasta o seu tempo? É a única coisa realmente nossa."],
  marcopolo: ["Welcome, traveller! I am Marco Polo of Venice. I have seen wonders from here to Cathay. Where do you dream of going?", "Bem-vindo, viajante! Sou Marco Polo, de Veneza. Vi maravilhas daqui até Catai. Para onde você sonha ir?"],
};

const FOLLOW = [
  ["That's interesting! Can you tell me a little more about it?", "Que interessante! Pode me contar um pouco mais?"],
  ["Nice! And how did you feel about that?", "Legal! E como você se sentiu com isso?"],
  ["Great answer. Why do you think that is?", "Ótima resposta. Por que você acha isso?"],
];

export function demoGreeting(p, lang) {
  if (lang === "en" && EN_OPEN[p.id]) return { reply: EN_OPEN[p.id][0], translation: EN_OPEN[p.id][1] };
  const [r, t] = (HI[lang] || HI.en)(p.name.split(" ")[0]);
  return { reply: r, translation: t };
}

export function demoReply(p, lang, text, n) {
  if (p.id === "einstein" && /\b(ai|a\.i\.|artificial|intelig)/i.test(text) && lang === "en") {
    return { reply: "A machine that thinks? Wunderbar! In my day we had only calculating machines and the ideas of young Turing. If I had had such a tool, perhaps the unified field theory would not have escaped me! Tell me, does it imagine, or does it only calculate?",
      translation: "Uma máquina que pensa? Maravilha! No meu tempo só tínhamos máquinas de calcular e as ideias do jovem Turing. Se eu tivesse uma ferramenta dessas, talvez a teoria do campo unificado não tivesse me escapado! Me diga: ela imagina ou só calcula?" };
  }
  if (lang !== "en") return { reply: "…", translation: "No modo demonstração as respostas de exemplo são em inglês. Ative a IA para conversar em qualquer idioma." };
  const [r, t] = FOLLOW[n % FOLLOW.length];
  return { reply: r, translation: t };
}
