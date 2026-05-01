-- profile: user_id is foreign key to auth.users
create table public.profile (
  user_id uuid primary key references auth.users(id) on delete cascade,
  persona text not null check (persona in ('A','B','C')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- quiz_session: anonymous OR authenticated
create table public.quiz_session (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  anon_token text,
  persona text not null check (persona in ('A','B','C')),
  created_at timestamptz not null default now(),
  -- exactly one of user_id or anon_token must be set
  constraint session_owner_xor check (
    (user_id is not null and anon_token is null) or
    (user_id is null and anon_token is not null)
  )
);
create index quiz_session_user_id_idx on public.quiz_session(user_id);
create index quiz_session_anon_token_idx on public.quiz_session(anon_token);

create table public.quiz_answer (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.quiz_session(id) on delete cascade,
  question_id text not null,
  option_id text not null,
  stage smallint not null check (stage in (1,2,3)),
  created_at timestamptz not null default now()
);
create index quiz_answer_session_id_idx on public.quiz_answer(session_id);

-- job catalog (seed data)
create table public.job (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name_ko text not null,
  category text not null,
  summary_ko text not null,
  next_steps_ko text not null,
  score_weights jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- result snapshot per stage
create table public.result (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.quiz_session(id) on delete cascade,
  stage smallint not null check (stage in (1,2,3)),
  recommendations jsonb not null,
  created_at timestamptz not null default now()
);
create index result_session_id_idx on public.result(session_id);

-- RLS
alter table public.profile enable row level security;
alter table public.quiz_session enable row level security;
alter table public.quiz_answer enable row level security;
alter table public.job enable row level security;
alter table public.result enable row level security;

-- profile: 본인만 read/write
create policy profile_self_read on public.profile
  for select using (auth.uid() = user_id);
create policy profile_self_write on public.profile
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- job: 모두 read 허용 (시드 데이터, 공개)
create policy job_public_read on public.job
  for select using (true);

-- quiz_session: authenticated user can access their own; anon access goes
-- through service_role in server actions.
create policy quiz_session_self on public.quiz_session
  for all using (
    auth.uid() = user_id
  ) with check (
    auth.uid() = user_id or user_id is null
  );

-- quiz_answer: only via owning session
create policy quiz_answer_self on public.quiz_answer
  for all using (
    exists (
      select 1 from public.quiz_session s
      where s.id = quiz_answer.session_id
        and (s.user_id = auth.uid())
    )
  ) with check (
    exists (
      select 1 from public.quiz_session s
      where s.id = quiz_answer.session_id
        and (s.user_id = auth.uid() or s.user_id is null)
    )
  );

-- result: only via owning session
create policy result_self on public.result
  for all using (
    exists (
      select 1 from public.quiz_session s
      where s.id = result.session_id
        and (s.user_id = auth.uid())
    )
  ) with check (
    exists (
      select 1 from public.quiz_session s
      where s.id = result.session_id
        and (s.user_id = auth.uid() or s.user_id is null)
    )
  );
