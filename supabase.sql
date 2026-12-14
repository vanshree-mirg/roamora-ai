create table if not exists public.trips (id uuid primary key, user_id uuid not null references auth.users(id) on delete cascade, content jsonb not null, created_at timestamptz default now());
alter table public.trips enable row level security;
create policy "Own trips only" on public.trips for all to authenticated using (auth.uid()=user_id) with check (auth.uid()=user_id);
