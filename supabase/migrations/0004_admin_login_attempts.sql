-- Admin login attempts, used to lock out brute-force guessing of the admin
-- password.
--
-- One row per attempt. The client IP is stored only as a salted hash, never in
-- the clear. Only the server (service role) touches this table: RLS is on with
-- no policies, and anon/authenticated are explicitly revoked, so the public API
-- cannot read or write it.
--
-- Safe to run on an existing database. If it has not been applied the app
-- degrades to a per-instance in-memory limiter, so the admin still works.

create table if not exists public.admin_login_attempts (
  id         bigint generated always as identity primary key,
  ip_hash    text        not null,
  success    boolean     not null default false,
  created_at timestamptz not null default now()
);

create index if not exists admin_login_attempts_ip_created_idx
  on public.admin_login_attempts (ip_hash, created_at desc);

create index if not exists admin_login_attempts_created_idx
  on public.admin_login_attempts (created_at desc);

alter table public.admin_login_attempts enable row level security;

revoke all on public.admin_login_attempts from anon, authenticated;
