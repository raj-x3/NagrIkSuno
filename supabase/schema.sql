-- NagrikSuno One-Day MVP Schema
-- Run this in your Supabase SQL Editor

create extension if not exists "pgcrypto";

create table if not exists public.complaints (
  id uuid primary key default gen_random_uuid(),
  reference_code text not null unique,
  user_id uuid not null references auth.users(id) on delete cascade,
  language text not null check (language in ('en', 'hi')),
  conversation_language text not null default 'en' check (conversation_language in ('en', 'hi')),
  document_language text not null default 'en' check (document_language in ('en', 'hi')),
  category text not null check (
    category in (
      'road damage',
      'garbage',
      'water supply',
      'drainage',
      'streetlight',
      'public facility',
      'other'
    )
  ),
  title text not null,
  location text not null,
  landmark text not null default '',
  duration text not null default '',
  description text not null,
  suggested_authority text not null default '',
  photo_path text,
  status text not null default 'confirmed' check (status in ('draft', 'confirmed')),
  created_at timestamptz not null default now(),
  confirmed_at timestamptz not null default now()
);

alter table public.complaints
  add column if not exists conversation_language text not null default 'en' check (conversation_language in ('en', 'hi'));
alter table public.complaints
  add column if not exists document_language text not null default 'en' check (document_language in ('en', 'hi'));

create index if not exists complaints_user_id_created_at_idx
  on public.complaints (user_id, created_at desc);

alter table public.complaints enable row level security;

grant usage on schema public to authenticated;
grant select, insert on public.complaints to authenticated;

drop policy if exists "Citizens can read own complaints" on public.complaints;
create policy "Citizens can read own complaints"
  on public.complaints
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Citizens can insert own complaints" on public.complaints;
create policy "Citizens can insert own complaints"
  on public.complaints
  for insert
  to authenticated
  with check (auth.uid() = user_id);

-- Optional private bucket for citizen evidence photos
insert into storage.buckets (id, name, public)
values ('complaint-evidence', 'complaint-evidence', false)
on conflict (id) do nothing;

drop policy if exists "Citizens can upload own evidence photos" on storage.objects;
create policy "Citizens can upload own evidence photos"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'complaint-evidence'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

drop policy if exists "Citizens can view own evidence photos" on storage.objects;
create policy "Citizens can view own evidence photos"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'complaint-evidence'
    and auth.uid()::text = (storage.foldername(name))[1]
  );
