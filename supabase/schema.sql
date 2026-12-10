-- Run this once in Supabase: SQL Editor -> New query -> paste -> Run.

create table if not exists public.draws (
  id          text primary key,          -- random link id
  giver       text not null,             -- who this link belongs to (not secret)
  ciphertext  text not null,             -- encrypted receiver name
  iv          text not null,
  created_at  timestamptz not null default now()
);

-- Lock the table: no public access at all. Only the server (service-role key) can read/write.
alter table public.draws enable row level security;
