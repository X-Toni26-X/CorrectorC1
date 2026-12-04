-- Lista de espera del plan premium (fase beta, antes de activar los cobros).
create table public.waitlist (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  email text not null check (char_length(email) <= 320),
  comment text check (comment is null or char_length(comment) <= 1000),
  created_at timestamptz not null default now()
);

alter table public.waitlist enable row level security;

create policy "waitlist_select_own" on public.waitlist
  for select to authenticated using (auth.uid() = user_id);
create policy "waitlist_insert_own" on public.waitlist
  for insert to authenticated with check (auth.uid() = user_id);
create policy "waitlist_update_own" on public.waitlist
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

grant select, insert on public.waitlist to authenticated;
grant update (comment) on public.waitlist to authenticated;
grant all on public.waitlist to service_role;

revoke all on public.waitlist from anon;
revoke truncate, references, trigger on public.waitlist from authenticated;
