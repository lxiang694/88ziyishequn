-- 登入裝置憑證僅供伺服器存取；不儲存原始憑證或密碼。
create table if not exists public.admin_sessions (
  token_hash text primary key check (char_length(token_hash) = 64),
  admin_id integer not null references public.admin_users(id) on delete cascade,
  password_fingerprint text not null check (char_length(password_fingerprint) = 64),
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);
create index if not exists admin_sessions_admin_expiry_idx on public.admin_sessions (admin_id, expires_at);
alter table public.admin_sessions enable row level security;
revoke all on table public.admin_sessions from public, anon, authenticated;
grant select, insert, delete on table public.admin_sessions to service_role;
