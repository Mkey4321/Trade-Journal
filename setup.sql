-- Trade OS – einmal im Supabase "SQL Editor" ausführen (alles markieren → Run).
-- Legt die Tabelle für dein Journal und den Speicher für Screenshots an.
-- Row Level Security sorgt dafür, dass jedes Konto nur seine eigenen Daten sieht.

create table if not exists public.journal (
  user_id    uuid primary key references auth.users (id) on delete cascade default auth.uid(),
  data       jsonb not null,
  rev        text  not null,
  updated_at timestamptz not null default now()
);

alter table public.journal enable row level security;

-- Neue Supabase-Projekte geben Tabellen nicht mehr automatisch für die App frei:
-- nur eingeloggte Konten dürfen zugreifen (und dank RLS nur auf die eigene Zeile).
revoke all on table public.journal from anon;
grant select, insert, update, delete on table public.journal to authenticated;

drop policy if exists "journal: read own"   on public.journal;
drop policy if exists "journal: insert own" on public.journal;
drop policy if exists "journal: update own" on public.journal;
drop policy if exists "journal: delete own" on public.journal;

create policy "journal: read own"   on public.journal for select to authenticated using (auth.uid() = user_id);
create policy "journal: insert own" on public.journal for insert to authenticated with check (auth.uid() = user_id);
create policy "journal: update own" on public.journal for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "journal: delete own" on public.journal for delete to authenticated using (auth.uid() = user_id);

-- Privater Speicher für Screenshots: <deine user id>/<bild id>
insert into storage.buckets (id, name, public)
values ('screenshots', 'screenshots', false)
on conflict (id) do nothing;

drop policy if exists "screenshots: read own"   on storage.objects;
drop policy if exists "screenshots: insert own" on storage.objects;
drop policy if exists "screenshots: update own" on storage.objects;
drop policy if exists "screenshots: delete own" on storage.objects;

create policy "screenshots: read own" on storage.objects for select to authenticated
  using (bucket_id = 'screenshots' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "screenshots: insert own" on storage.objects for insert to authenticated
  with check (bucket_id = 'screenshots' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "screenshots: update own" on storage.objects for update to authenticated
  using (bucket_id = 'screenshots' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'screenshots' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "screenshots: delete own" on storage.objects for delete to authenticated
  using (bucket_id = 'screenshots' and (storage.foldername(name))[1] = auth.uid()::text);
