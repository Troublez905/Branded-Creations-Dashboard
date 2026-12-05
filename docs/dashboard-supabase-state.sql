create table if not exists public.branded_dashboard_state (
  id text primary key check (id = 'studio'),
  state jsonb not null check (jsonb_typeof(state) = 'object'),
  updated_at timestamptz not null default now()
);
alter table public.branded_dashboard_state enable row level security;
revoke all on table public.branded_dashboard_state from anon, authenticated;
grant select, insert, update on table public.branded_dashboard_state to service_role;
