-- SpeakIN: planos (Grátis e Pro), limites de IA por plano e dados de cobrança do Stripe.

-- Assinatura do aluno. Escrita só pelo servidor (webhook do Stripe).
create table if not exists public.sp_subscriptions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  plan text not null default 'free',            -- free | pro_mensal | pro_semestral | pro_anual
  status text not null default 'inactive',      -- active | trialing | past_due | canceled | refunded | inactive
  period_end timestamptz,
  started_at timestamptz,
  stripe_customer text,
  stripe_subscription text,
  updated_at timestamptz not null default now()
);
alter table public.sp_subscriptions enable row level security;
create policy "sp_subscriptions: ler a própria" on public.sp_subscriptions for select to authenticated using (user_id = auth.uid());
grant select on public.sp_subscriptions to authenticated;
grant all on public.sp_subscriptions to service_role;

-- Pro ativo agora?
create or replace function public.sp_is_pro(p_user uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from sp_subscriptions
    where user_id = p_user and plan <> 'free'
      and status in ('active', 'trialing', 'past_due')
      and (period_end is null or period_end > now())
  );
$$;
revoke all on function public.sp_is_pro(uuid) from public, anon, authenticated;
grant execute on function public.sp_is_pro(uuid) to service_role;

-- Reserva 1 uso de IA conforme o plano. Devolve json: { ok, pro, left_day, reason }.
-- Grátis: p_free_day por dia. Pro: p_pro_day por dia e p_pro_month no mês (uso justo).
create or replace function public.sp_take_quota_plan(p_user uuid, p_free_day int, p_pro_day int, p_pro_month int)
returns json language plpgsql security definer set search_path = public as $$
declare pro boolean := sp_is_pro(p_user); d int; m int; lim int;
begin
  lim := case when pro then p_pro_day else p_free_day end;
  insert into sp_usage (user_id, day, count) values (p_user, current_date, 1)
  on conflict (user_id, day) do update set count = sp_usage.count + 1
  returning count into d;
  select coalesce(sum(count), 0) into m from sp_usage where user_id = p_user and day >= date_trunc('month', current_date);
  if d > lim or (pro and m > p_pro_month) then
    update sp_usage set count = count - 1 where user_id = p_user and day = current_date;
    return json_build_object('ok', false, 'pro', pro, 'left_day', 0, 'reason', case when d > lim then 'day' else 'month' end);
  end if;
  return json_build_object('ok', true, 'pro', pro, 'left_day', lim - d, 'reason', '');
end $$;
revoke all on function public.sp_take_quota_plan(uuid, int, int, int) from public, anon, authenticated;
grant execute on function public.sp_take_quota_plan(uuid, int, int, int) to service_role;

-- O que o app mostra na tela de plano (só os dados do próprio aluno).
create or replace function public.sp_my_plan()
returns json language plpgsql stable security definer set search_path = public as $$
declare uid uuid := auth.uid(); s sp_subscriptions; pro boolean;
begin
  if uid is null then return null; end if;
  select * into s from sp_subscriptions where user_id = uid;
  pro := sp_is_pro(uid);
  return json_build_object(
    'plan', case when pro then s.plan else 'free' end,
    'status', coalesce(s.status, 'inactive'),
    'period_end', s.period_end,
    'started_at', s.started_at,
    'has_customer', s.stripe_customer is not null,
    'used_today', coalesce((select count from sp_usage where user_id = uid and day = current_date), 0),
    'used_month', coalesce((select sum(count) from sp_usage where user_id = uid and day >= date_trunc('month', current_date)), 0)
  );
end $$;
revoke all on function public.sp_my_plan() from public, anon;
grant execute on function public.sp_my_plan() to authenticated;

-- Eventos do Stripe já processados (o webhook pode chegar repetido).
create table if not exists public.sp_stripe_events (
  id text primary key,
  type text not null,
  created_at timestamptz not null default now()
);
alter table public.sp_stripe_events enable row level security;
grant all on public.sp_stripe_events to service_role;
