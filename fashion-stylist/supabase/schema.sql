-- Run this entire script in Supabase SQL Editor for the FASHION project.
create table if not exists public.saved_items (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  content text not null,
  created_at timestamptz not null default now()
);
alter table public.saved_items enable row level security;
create policy "Users read own saved items" on public.saved_items for select using (auth.uid() = owner_id);
create policy "Users insert own saved items" on public.saved_items for insert with check (auth.uid() = owner_id);
create policy "Users delete own saved items" on public.saved_items for delete using (auth.uid() = owner_id);
