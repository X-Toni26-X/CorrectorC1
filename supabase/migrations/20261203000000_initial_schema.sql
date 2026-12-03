-- CorrectorC1 — esquema inicial
-- Tablas: profiles, tasks, submissions, grammar_questions, grammar_answers
-- Row Level Security activada en todas las tablas.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  variety text not null default 'valencia'
    check (variety in ('valencia', 'catala_central', 'catala_balear')),
  certifier text not null default 'jqcv',
  ui_language text not null default 'ca' check (ui_language in ('ca', 'es')),
  plan text not null default 'free' check (plan in ('free', 'premium')),
  stripe_customer_id text unique,
  stripe_subscription_id text,
  subscription_status text,
  free_corrections_used integer not null default 0 check (free_corrections_used >= 0),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles_select_own" on public.profiles
  for select to authenticated using (auth.uid() = id);

create policy "profiles_update_own" on public.profiles
  for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

-- Los usuarios solo pueden modificar sus preferencias. El plan, los datos de Stripe
-- y el contador de correcciones gratuitas solo los cambia el servidor (service role).
revoke update on public.profiles from authenticated, anon;
grant update (variety, certifier, ui_language) on public.profiles to authenticated;

-- ---------------------------------------------------------------------------
-- tasks
-- ---------------------------------------------------------------------------
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  variety text not null check (variety in ('valencia', 'catala_central', 'catala_balear')),
  certifier text not null,
  task_type text not null check (task_type in (
    'carta_formal', 'carta_informal', 'article_opinio', 'informe', 'text_argumentatiu', 'resum'
  )),
  instructions text not null,
  source_text text,
  recipient text not null,
  register text not null,
  word_min integer not null check (word_min > 0),
  word_max integer not null check (word_max >= word_min),
  time_limit_minutes integer,
  created_at timestamptz not null default now()
);

create index if not exists tasks_user_id_created_at_idx on public.tasks (user_id, created_at desc);

alter table public.tasks enable row level security;

create policy "tasks_select_own" on public.tasks
  for select to authenticated using (auth.uid() = user_id);

create policy "tasks_insert_own" on public.tasks
  for insert to authenticated with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- submissions
-- ---------------------------------------------------------------------------
create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  response_text text not null,
  word_count integer not null check (word_count >= 0),
  flagged_barbarisms jsonb not null default '[]'::jsonb,
  feedback jsonb not null,
  overall_score numeric(4, 2) not null check (overall_score >= 0 and overall_score <= 10),
  estimated_result text not null check (estimated_result in ('apte', 'no_apte')),
  created_at timestamptz not null default now()
);

create index if not exists submissions_user_id_created_at_idx on public.submissions (user_id, created_at desc);
create index if not exists submissions_task_id_idx on public.submissions (task_id);

alter table public.submissions enable row level security;

create policy "submissions_select_own" on public.submissions
  for select to authenticated using (auth.uid() = user_id);

create policy "submissions_insert_own" on public.submissions
  for insert to authenticated
  with check (
    auth.uid() = user_id
    and exists (select 1 from public.tasks t where t.id = task_id and t.user_id = auth.uid())
  );

-- ---------------------------------------------------------------------------
-- grammar_questions
-- ---------------------------------------------------------------------------
create table if not exists public.grammar_questions (
  id uuid primary key default gen_random_uuid(),
  variety text not null check (variety in ('valencia', 'catala_central', 'catala_balear')),
  topic text not null,
  question text not null,
  options jsonb not null default '[]'::jsonb,
  correct_answer text not null,
  explanation text not null,
  status text not null default 'pending' check (status in ('pending', 'approved')),
  created_at timestamptz not null default now()
);

create index if not exists grammar_questions_lookup_idx
  on public.grammar_questions (variety, topic, status);

alter table public.grammar_questions enable row level security;

-- ---------------------------------------------------------------------------
-- grammar_answers
-- ---------------------------------------------------------------------------
create table if not exists public.grammar_answers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  question_id uuid not null references public.grammar_questions (id) on delete cascade,
  is_correct boolean not null,
  answered_at timestamptz not null default now()
);

create index if not exists grammar_answers_user_idx on public.grammar_answers (user_id, answered_at desc);

alter table public.grammar_answers enable row level security;

create policy "grammar_answers_select_own" on public.grammar_answers
  for select to authenticated using (auth.uid() = user_id);

create policy "grammar_answers_insert_own" on public.grammar_answers
  for insert to authenticated with check (auth.uid() = user_id);

-- Las preguntas aprobadas las lee cualquier usuario autenticado.
-- Además, cada usuario puede volver a leer las preguntas que ya ha respondido
-- (necesario para el modo "repassa els meus errors").
-- La inserción, edición y aprobación se hacen desde el servidor con service role.
create policy "grammar_questions_select_approved_or_answered" on public.grammar_questions
  for select to authenticated
  using (
    status = 'approved'
    or exists (
      select 1 from public.grammar_answers a
      where a.question_id = grammar_questions.id and a.user_id = auth.uid()
    )
  );

-- ---------------------------------------------------------------------------
-- Incremento atómico del contador de correcciones gratuitas (solo service role)
-- ---------------------------------------------------------------------------
create or replace function public.increment_free_corrections(p_user_id uuid)
returns void
language sql
security definer
set search_path = public
as $$
  update public.profiles
  set free_corrections_used = free_corrections_used + 1
  where id = p_user_id;
$$;

revoke all on function public.increment_free_corrections(uuid) from public, anon, authenticated;
grant execute on function public.increment_free_corrections(uuid) to service_role;

-- ---------------------------------------------------------------------------
-- Trigger: crear el perfil cuando se registra un usuario
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
