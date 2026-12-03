// Edge Function "speakin-stripe-webhook": recebe os eventos do Stripe e atualiza o plano do aluno.
// Publicar SEM verificação de JWT (o Stripe não envia login); a segurança é a assinatura do Stripe.
// Segredos: STRIPE_SECRET_KEY e STRIPE_WEBHOOK_SECRET (whsec_...).
// Eventos a marcar no Stripe: checkout.session.completed, customer.subscription.created,
// customer.subscription.updated, customer.subscription.deleted, invoice.payment_failed.
import Stripe from "npm:stripe@17";
import { createClient } from "npm:@supabase/supabase-js@2";

const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", { httpClient: Stripe.createFetchHttpClient() });
const crypto = Stripe.createSubtleCryptoProvider();
const db = () => createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

async function saveSubscription(subId: string) {
  const s = await stripe.subscriptions.retrieve(subId);
  const userId = s.metadata?.user_id;
  if (!userId || s.metadata?.app !== "speakin") return;
  // período: campo da assinatura (APIs antigas) ou do item (APIs novas)
  const end = (s as unknown as { current_period_end?: number }).current_period_end
    ?? (s.items.data[0] as unknown as { current_period_end?: number })?.current_period_end;
  const { error } = await db().from("sp_subscriptions").upsert({
    user_id: userId,
    plan: s.metadata.plan || "pro_mensal",
    status: s.status === "canceled" ? "canceled" : s.status,
    period_end: end ? new Date(end * 1000).toISOString() : null,
    started_at: new Date(s.start_date * 1000).toISOString(),
    stripe_customer: typeof s.customer === "string" ? s.customer : s.customer.id,
    stripe_subscription: s.id,
    updated_at: new Date().toISOString(),
  });
  if (error) throw error;
}

Deno.serve(async (req) => {
  const sig = req.headers.get("stripe-signature");
  const body = await req.text();
  let event: Stripe.Event;
  try {
    event = await stripe.webhooks.constructEventAsync(body, sig || "", Deno.env.get("STRIPE_WEBHOOK_SECRET") || "", undefined, crypto);
  } catch (_) {
    return new Response("assinatura inválida", { status: 400 });
  }
  const client = db();
  const { error: dup } = await client.from("sp_stripe_events").insert({ id: event.id, type: event.type });
  if (dup) return new Response("ok (repetido)", { status: 200 });

  try {
    if (event.type === "checkout.session.completed") {
      const s = event.data.object as Stripe.Checkout.Session;
      if (s.subscription) await saveSubscription(typeof s.subscription === "string" ? s.subscription : s.subscription.id);
    } else if (event.type.startsWith("customer.subscription.")) {
      await saveSubscription((event.data.object as Stripe.Subscription).id);
    } else if (event.type === "invoice.payment_failed") {
      const inv = event.data.object as unknown as { subscription?: string; parent?: { subscription_details?: { subscription?: string } } };
      const sub = inv.subscription || inv.parent?.subscription_details?.subscription;
      if (sub) await saveSubscription(sub);
    }
  } catch (e) {
    console.error("webhook", event.type, e);
    await client.from("sp_stripe_events").delete().eq("id", event.id); // deixa o Stripe tentar de novo
    return new Response("erro", { status: 500 });
  }
  return new Response("ok", { status: 200 });
});
