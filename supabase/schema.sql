-- Rinocular (Silent Debt Radar V1) — Supabase PostgreSQL + RLS Schema
-- Run this in your Supabase Dashboard -> SQL Editor

create table if not exists public.user_radar_state (
  user_id uuid primary key references auth.users (id) on delete cascade,
  essentials jsonb not null default '{}'::jsonb,
  loans jsonb not null default '[]'::jsonb,
  cards jsonb not null default '[]'::jsonb,
  ious jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.user_radar_state enable row level security;

create policy "Users can view their own radar state"
  on public.user_radar_state
  for select
  using (auth.uid() = user_id);

create policy "Users can insert their own radar state"
  on public.user_radar_state
  for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own radar state"
  on public.user_radar_state
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete their own radar state"
  on public.user_radar_state
  for delete
  using (auth.uid() = user_id);
