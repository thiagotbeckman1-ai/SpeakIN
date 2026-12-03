// Planos do SpeakIN. Fonte única: app, página inicial e função de cobrança (copiada por scripts/sync-personas.mjs).
// Valores em centavos de real. Cobrança recorrente no cartão pelo Stripe.

export const LIMITS = {
  freeDay: 5,      // conversas com IA por dia no plano Grátis
  proDay: 50,      // por dia no Pro
  proMonth: 600,   // uso justo no Pro (mês)
};

export const REFUND_DAYS = 7; // direito de arrependimento (CDC, art. 49): reembolso integral em até 7 dias

export const PLANS = [
  {
    id: "pro_mensal", name: "Pro Mensal", interval: "month", intervalCount: 1,
    amount: 4990, perMonth: 4990, save: 0, label: "por mês",
  },
  {
    id: "pro_semestral", name: "Pro Semestral", interval: "month", intervalCount: 6,
    amount: 26940, perMonth: 4490, save: 10, label: "a cada 6 meses",
  },
  {
    id: "pro_anual", name: "Pro Anual", interval: "year", intervalCount: 1,
    amount: 47880, perMonth: 3990, save: 20, label: "por ano", best: true,
  },
];

export const FREE_FEATURES = [
  "Todas as lições, exercícios e revisão",
  "Exercícios de pronúncia pelo microfone",
  `${LIMITS.freeDay} conversas com IA por dia`,
  "Plano de estudos, metas e conquistas",
];
export const PRO_FEATURES = [
  "Tudo do Grátis",
  `Até ${LIMITS.proDay} conversas com IA por dia`,
  "Entrevistas com a Victoria e relatório com nota",
  "Lições sob medida criadas pela IA",
  "Todos os tutores e personagens históricos",
  "Progresso salvo na nuvem em todos os aparelhos",
];

export const brl = (cents) => (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
export const planById = (id) => PLANS.find((p) => p.id === id);
