-- NGNX GAMES database setup
-- Run this entire script in Supabase Dashboard > SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.games (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 70),
  genre text not null,
  description text not null check (char_length(description) <= 500),
  game_url text not null,
  cover_url text,
  tags text[] not null default '{}',
  featured boolean not null default false,
  published boolean not null default false,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.games enable row level security;

-- Public visitors can only read published games.
drop policy if exists "Public can read published games" on public.games;
create policy "Public can read published games"
on public.games for select
using (published = true or auth.uid() = created_by);

-- Signed-in creator can add, edit and remove only their own records.
drop policy if exists "Creator can insert own games" on public.games;
create policy "Creator can insert own games"
on public.games for insert to authenticated
with check (auth.uid() = created_by);

drop policy if exists "Creator can update own games" on public.games;
create policy "Creator can update own games"
on public.games for update to authenticated
using (auth.uid() = created_by)
with check (auth.uid() = created_by);

drop policy if exists "Creator can delete own games" on public.games;
create policy "Creator can delete own games"
on public.games for delete to authenticated
using (auth.uid() = created_by);

-- Public cover image bucket (only images, max 5 MB).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('game-covers', 'game-covers', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = true, file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg','image/png','image/webp'];

drop policy if exists "Public can view game covers" on storage.objects;
create policy "Public can view game covers"
on storage.objects for select
using (bucket_id = 'game-covers');

drop policy if exists "Authenticated users can upload game covers" on storage.objects;
create policy "Authenticated users can upload game covers"
on storage.objects for insert to authenticated
with check (bucket_id = 'game-covers');

drop policy if exists "Authenticated users can update game covers" on storage.objects;
create policy "Authenticated users can update game covers"
on storage.objects for update to authenticated
using (bucket_id = 'game-covers')
with check (bucket_id = 'game-covers');

drop policy if exists "Authenticated users can delete game covers" on storage.objects;
create policy "Authenticated users can delete game covers"
on storage.objects for delete to authenticated
using (bucket_id = 'game-covers');
