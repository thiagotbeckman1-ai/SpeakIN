// Edge Function "speakin-billing": assinatura Pro pelo Stripe.
// Ações (aluno logado): checkout (abre o pagamento), portal (trocar cartão/cancelar), refund (arrependimento em até 7 dias).
// Segredos: STRIPE_SECRET_KEY. Opcional: APP_URL (padrão https://speakin-gts.netlify.app/app/).
import Stripe from "npm:stripe@17";
import { createClient } from "npm:@supabase/supabase-js@2";
import { PLANS, REFUND_DAYS, planById } from "./plans.js";

const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", { httpClient: Stripe.createFetchHttpClient() });
const APP_URL = Deno.env.get("APP_URL") || "https://speakin-gts.netlify.app/app/";
const admin = () => createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (!Deno.env.get("STRIPE_SECRET_KEY")) return json({ error: "Pagamentos ainda não ativados. Tente mais tarde." }, 503);
  const db = admin();
  const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  const { data: u } = await db.auth.getUser(token);
  const user = u?.user;
  if (!user) return json({ error: "Entre na sua conta para assinar." }, 401);

  let body: Record<string, unknown> = {};
  try { body = await req.json(); } catch { /* vazio */ }
  const { data: sub } = await db.from("sp_subscriptions").select("*").eq("user_id", user.id).maybeSingle();

  try {
    if (body.action === "checkout") {
      const plan = planById(String(body.plan));
      if (!plan) return json({ error: "Plano inválido." }, 400);
      let customer = sub?.stripe_customer as string | undefined;
      if (!customer) {
        const c = await stripe.customers.create({ email: user.email, metadata: { user_id: user.id } });
        customer = c.id;
        await db.from("sp_subscriptions").upsert({ user_id: user.id, stripe_customer: customer, updated_at: new Date().toISOString() });
      }
      const session = await stripe.checkout.sessions.create({
        mode: "subscription",
        customer,
        client_reference_id: user.id,
        locale: "pt-BR",
        payment_method_types: ["card"],
        allow_promotion_codes: true,
        line_items: [{
          quantity: 1,
          price_data: {
            currency: "brl",
            unit_amount: plan.amount,
            recurring: { interval: plan.interval as "month" | "year", interval_count: plan.intervalCount },
            product_data: { name: `SpeakIN ${plan.name}`, metadata: { app: "speakin", plan: plan.id } },
          },
        }],
        subscription_data: { metadata: { app: "speakin", user_id: user.id, plan: plan.id } },
        metadata: { app: "speakin", user_id: user.id, plan: plan.id },
        success_url: APP_URL + "#/plano?ok=1",
        cancel_url: APP_URL + "#/plano",
        custom_text: { submit: { message: `Garantia de ${REFUND_DAYS} dias: se não gostar, peça o reembolso integral pelo app.` } },
      });
      return json({ url: session.url });
    }

    if (body.action === "portal") {
      if (!sub?.stripe_customer) return json({ error: "Você ainda não tem assinatura." }, 400);
      const p = await stripe.billingPortal.sessions.create({ customer: sub.stripe_customer, return_url: APP_URL + "#/plano", locale: "pt-BR" });
      return json({ url: p.url });
    }

    if (body.action === "refund") {
      if (!sub?.stripe_subscription || !sub.started_at) return json({ error: "Não há assinatura para reembolsar." }, 400);
      const days = (Date.now() - new Date(sub.started_at).getTime()) / 86400000;
      if (days > REFUND_DAYS) return json({ error: `O reembolso automático vale até ${REFUND_DAYS} dias após a assinatura. Você pode cancelar a renovação em "Gerenciar assinatura".` }, 400);
      const charges = await stripe.charges.list({ customer: sub.stripe_customer, limit: 5 });
      const charge = charges.data.find((c) => c.paid && !c.refunded && (Date.now() / 1000 - c.created) < (REFUND_DAYS + 1) * 86400);
      if (charge) await stripe.refunds.create({ charge: charge.id, reason: "requested_by_customer", metadata: { app: "speakin", user_id: user.id } });
      await stripe.subscriptions.cancel(sub.stripe_subscription);
      await db.from("sp_subscriptions").update({ status: "refunded", period_end: new Date().toISOString(), updated_at: new Date().toISOString() }).eq("user_id", user.id);
      return json({ ok: true, refunded: !!charge });
    }

    if (body.action === "plans") return json({ plans: PLANS });
    return json({ error: "Ação desconhecida." }, 400);
  } catch (e) {
    console.error("speakin-billing", e);
    return json({ error: "Não foi possível falar com o sistema de pagamento. Tente de novo em instantes." }, 502);
  }
});
