// Plano do aluno: uso de hoje, assinatura Pro, gerenciar e reembolso em 7 dias.
import * as be from "../backend.js";
import { icon } from "../icons.js";
import { esc, $, $$, sheet, backBar, loading, toast } from "../ui.js";
import { PLANS, LIMITS, REFUND_DAYS, FREE_FEATURES, PRO_FEATURES, brl, planById } from "../data/plans.js";

const ticks = (list) => `<ul class="clean" style="list-style:none;padding:0">${list.map((x) => `<li class="row" style="align-items:flex-start;gap:8px">${icon("check", 16, 2.4)}<span>${esc(x)}</span></li>`).join("")}</ul>`;

export function planCards(current = "free") {
  return `<div class="grid2">${PLANS.map((p) => `<div class="card col" style="gap:8px;${p.best ? "border:2px solid var(--pr)" : ""}">
      <div class="row between"><b style="font-size:17px">${p.name}</b>${p.save ? `<span class="tag ${p.best ? "pr" : "gold"}">economize ${p.save}%</span>` : ""}</div>
      <div><span style="font-size:30px;font-weight:800">${brl(p.perMonth)}</span><span class="mut">/mês</span></div>
      <div class="mut small">${p.intervalCount > 1 || p.interval === "year" ? `${brl(p.amount)} ${p.label}` : "cobrado todo mês"}</div>
      ${current === p.id ? `<span class="btn ghost block" style="cursor:default">Seu plano</span>` : `<button class="btn ${p.best ? "pr" : ""} block" data-buy="${p.id}">Assinar ${p.name.replace("Pro ", "")}</button>`}
    </div>`).join("")}</div>`;
}

export function bindBuy(root) {
  $$("[data-buy]", root).forEach((b) => (b.onclick = async () => {
    if (!be.user()) { location.hash = "#/cadastro"; window.SpeakIN.route(); return; }
    b.disabled = true; b.textContent = "Abrindo pagamento…";
    try { const r = await be.billing("checkout", { plan: b.dataset.buy }); location.href = r.url; }
    catch (e) { toast(e.message, "", "x"); b.disabled = false; b.textContent = "Tentar de novo"; }
  }));
}

export function renderPlan(v) {
  v.innerHTML = backBar("Meu plano", "#/perfil") + loading("Carregando seu plano…");
  if (/ok=1/.test(location.hash)) toast("Pagamento recebido! Liberando o Pro…", "gold", "trophy");
  (async () => {
    const p = be.user() ? await be.myPlan() : null;
    const pro = p && p.plan !== "free";
    const lim = pro ? LIMITS.proDay : LIMITS.freeDay;
    const used = p ? p.used_today : 0;
    const days = p && p.started_at ? (Date.now() - new Date(p.started_at).getTime()) / 86400000 : 99;
    v.innerHTML = `${backBar("Meu plano", "#/perfil")}
      <div class="card ${pro ? "hero" : ""}">
        <span class="eyebrow" ${pro ? 'style="color:rgba(255,255,255,.8)"' : ""}>Plano atual</span>
        <h2 style="font-size:26px;margin:4px 0">${pro ? esc(planById(p.plan)?.name || "Pro") : "Grátis"}</h2>
        ${pro && p.period_end ? `<div class="mut small">${p.status === "canceled" ? "Acesso até" : "Renova em"} ${new Date(p.period_end).toLocaleDateString("pt-BR")}</div>` : ""}
        <div style="margin-top:14px"><div class="row between small"><span>Conversas com IA hoje</span><b>${used} / ${lim}</b></div>
        <div class="bar" style="margin-top:6px"><i style="width:${Math.min(100, (used / lim) * 100)}%"></i></div></div>
        ${pro ? `<div class="mut small" style="margin-top:6px">Este mês: ${p.used_month} / ${LIMITS.proMonth} (uso justo)</div>` : ""}
      </div>
      ${!be.user() ? `<div class="notice" style="margin-top:14px">${icon("user", 18)}<span>Você está usando o SpeakIN sem conta. <a href="#/cadastro" id="mk">Crie sua conta</a> para conversar com a IA e assinar o Pro.</span></div>` : ""}
      ${pro ? `<div class="col" style="margin-top:14px">
          <button class="btn ghost" id="portal">${icon("settings", 17)} Gerenciar assinatura (cartão, cancelar)</button>
          ${days <= REFUND_DAYS && p.status !== "refunded" ? `<button class="btn ghost" id="refund" style="color:var(--er)">${icon("refresh", 17)} Pedir reembolso integral (garantia de ${REFUND_DAYS} dias)</button>` : ""}
        </div>` : `
        <div class="section"><h2>SpeakIN Pro</h2><span class="mut small">Cancele quando quiser · garantia de ${REFUND_DAYS} dias</span></div>
        ${planCards("free")}
        <div class="grid2" style="margin-top:14px">
          <div class="card flat"><b>Grátis</b>${ticks(FREE_FEATURES)}</div>
          <div class="card flat"><b>Pro</b>${ticks(PRO_FEATURES)}</div>
        </div>`}
      <p class="mut tiny" style="margin-top:18px">Pagamento seguro pelo Stripe, no cartão de crédito. A assinatura renova sozinha no fim de cada período; você pode cancelar a renovação a qualquer momento e continua com acesso até o fim do período pago. Direito de arrependimento: reembolso integral em até ${REFUND_DAYS} dias após a contratação (CDC, art. 49). Os limites de uso justo protegem a qualidade do serviço para todos. Veja os <a href="../termos.html" target="_blank">Termos de Uso</a> e a <a href="../privacidade.html" target="_blank">Política de Privacidade</a>.</p>`;
    bindBuy(v);
    const mk = $("#mk", v); if (mk) mk.onclick = (e) => { e.preventDefault(); be.setLocalMode(false); location.hash = "#/cadastro"; window.SpeakIN.route(); };
    const portal = $("#portal", v);
    if (portal) portal.onclick = async () => { try { const r = await be.billing("portal"); location.href = r.url; } catch (e) { toast(e.message, "", "x"); } };
    const refund = $("#refund", v);
    if (refund) refund.onclick = () => {
      const { el, close } = sheet(`<div class="col"><h2>Pedir reembolso?</h2><p class="mut" style="margin:0">Sua assinatura será cancelada agora e o valor pago volta integralmente para o cartão (o banco pode levar alguns dias para mostrar). Seu progresso continua salvo no plano Grátis.</p><p class="err" id="er"></p>
        <div class="row"><button class="btn ghost" data-close style="flex:1">Voltar</button><button class="btn" id="ok" style="flex:1;background:var(--er);color:#fff">Reembolsar</button></div></div>`);
      $("#ok", el).onclick = async () => {
        $("#ok", el).disabled = true;
        try { await be.billing("refund"); close(); toast("Reembolso solicitado.", "", "check"); renderPlan(v); }
        catch (e) { $("#er", el).textContent = e.message; $("#ok", el).disabled = false; }
      };
    };
  })();
}

// Aviso quando o limite acaba ou o recurso é do Pro (disparado pelo backend.js).
export function paywallSheet(msg) {
  const { el } = sheet(`<div class="col">
    <h2>${icon("star", 20)} Continue com o SpeakIN Pro</h2>
    <p class="mut" style="margin:0">${esc(msg)}</p>
    ${planCards("free")}
    <p class="mut tiny" style="margin:0">Garantia de ${REFUND_DAYS} dias: não gostou, reembolso integral.</p>
    <button class="btn ghost" data-close>Agora não</button></div>`);
  bindBuy(el);
}
