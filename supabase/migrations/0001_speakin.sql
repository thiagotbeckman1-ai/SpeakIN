-- SpeakIN: progresso do aluno, cota diária de IA e exclusão de conta (LGPD).

-- Estado do aluno (perfil, metas, XP, revisão, conversas): um documento por usuário.
create table if not exists public.sp_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.sp_state enable row level security;
create policy "sp_state: ler o próprio" on public.sp_state for select to authenticated using (user_id = auth.uid());
create policy "sp_state: criar o próprio" on public.sp_state for insert to authenticated with check (user_id = auth.uid());
create policy "sp_state: atualizar o próprio" on public.sp_state for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert, update on public.sp_state to authenticated;
grant all on public.sp_state to service_role;

-- Uso diário da IA (limite de custo). Escrita só pelo servidor.
create table if not exists public.sp_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null default current_date,
  count int not null default 0,
  primary key (user_id, day)
);
alter table public.sp_usage enable row level security;
create policy "sp_usage: ler o próprio" on public.sp_usage for select to authenticated using (user_id = auth.uid());
grant select on public.sp_usage to authenticated;
grant all on public.sp_usage to service_role;

-- Reserva 1 uso; devolve quantos restam hoje ou -1 se o limite acabou.
create or replace function public.sp_take_quota(p_user uuid, p_limit int)
returns int language plpgsql security definer set search_path = public as $$
declare v int;
begin
  insert into sp_usage (user_id, day, count) values (p_user, current_date, 1)
  on conflict (user_id, day) do update set count = sp_usage.count + 1
  returning count into v;
  if v > p_limit then
    update sp_usage set count = count - 1 where user_id = p_user and day = current_date;
    return -1;
  end if;
  return p_limit - v;
end $$;
revoke all on function public.sp_take_quota(uuid, int) from public, anon, authenticated;
grant execute on function public.sp_take_quota(uuid, int) to service_role;

-- Devolve 1 uso quando a IA falha (o aluno não paga por erro nosso).
create or replace function public.sp_refund_quota(p_user uuid)
returns void language sql security definer set search_path = public as $$
  update sp_usage set count = greatest(0, count - 1) where user_id = p_user and day = current_date;
$$;
revoke all on function public.sp_refund_quota(uuid) from public, anon, authenticated;
grant execute on function public.sp_refund_quota(uuid) to service_role;

-- Exclusão da própria conta: apaga o usuário e, em cascata, todos os dados dele.
create or replace function public.sp_delete_my_account()
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  delete from auth.users where id = auth.uid();
end $$;
revoke all on function public.sp_delete_my_account() from public, anon;
grant execute on function public.sp_delete_my_account() to authenticated;
