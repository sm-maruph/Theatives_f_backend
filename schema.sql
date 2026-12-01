create table if not exists public.finance_admins (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email = lower(btrim(email))),
  password_hash text not null,
  active boolean not null default true
);

create table if not exists public.finance_books (
  owner_id uuid primary key references public.finance_admins(id) on delete cascade,
  data jsonb not null check (jsonb_typeof(data) = 'object'),
  revision bigint not null default 1 check (revision > 0)
);

alter table public.finance_admins enable row level security;
alter table public.finance_books enable row level security;
revoke all on public.finance_admins, public.finance_books from public, anon, authenticated;
grant select, insert, update on public.finance_admins, public.finance_books to service_role;
