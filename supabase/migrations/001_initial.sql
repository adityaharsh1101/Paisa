-- PAISA — Initial Schema
-- Paste into Supabase Dashboard → SQL Editor → Run

create extension if not exists "uuid-ossp";

create table organisations (
  id uuid primary key default uuid_generate_v4(),
  name text not null, slug text unique not null,
  home_ccy text not null default 'INR', plan text not null default 'free',
  created_at timestamptz default now(), updated_at timestamptz default now()
);

create table members (
  id uuid primary key default uuid_generate_v4(),
  org_id uuid references organisations(id) on delete cascade not null,
  user_id uuid references auth.users(id) on delete cascade not null,
  email text not null, name text, avatar_url text,
  role text not null default 'editor',
  created_at timestamptz default now(), unique(org_id, user_id)
);

create table categories (
  id uuid primary key default uuid_generate_v4(),
  org_id uuid references organisations(id) on delete cascade not null,
  name text not null, type text not null, colour text not null default '#6366f1',
  icon text default '💰', is_default boolean default false, created_at timestamptz default now()
);

create table fx_rates (
  id uuid primary key default uuid_generate_v4(),
  org_id uuid references organisations(id) on delete cascade not null,
  from_ccy text not null, to_ccy text not null default 'INR',
  rate numeric(12,4) not null, updated_at timestamptz default now(),
  unique(org_id, from_ccy, to_ccy)
);

create table transactions (
  id uuid primary key default uuid_generate_v4(),
  org_id uuid references organisations(id) on delete cascade not null,
  date date not null, type text not null,
  category_id uuid references categories(id) on delete set null,
  description text, currency text not null default 'INR',
  amount numeric(14,2) not null, amount_inr numeric(14,2) not null,
  paid_by uuid references members(id) on delete set null,
  split_type text not null default '50/50', status text not null default 'confirmed',
  notes text, created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz default now(), updated_at timestamptz default now()
);

create table transaction_splits (
  id uuid primary key default uuid_generate_v4(),
  transaction_id uuid references transactions(id) on delete cascade not null,
  member_id uuid references members(id) on delete cascade not null,
  share_pct numeric(5,2) not null default 50.00,
  share_amount numeric(14,2) not null,
  created_at timestamptz default now(), unique(transaction_id, member_id)
);

create table invitations (
  id uuid primary key default uuid_generate_v4(),
  org_id uuid references organisations(id) on delete cascade not null,
  email text not null, role text not null default 'editor',
  token text unique not null default encode(gen_random_bytes(32), 'hex'),
  invited_by uuid references auth.users(id) on delete set null,
  accepted_at timestamptz, expires_at timestamptz default (now() + interval '7 days'),
  created_at timestamptz default now()
);

-- RLS
alter table organisations enable row level security;
alter table members enable row level security;
alter table categories enable row level security;
alter table fx_rates enable row level security;
alter table transactions enable row level security;
alter table transaction_splits enable row level security;
alter table invitations enable row level security;

create or replace function get_user_org_ids() returns setof uuid language sql security definer as $$
  select org_id from members where user_id = auth.uid();
$$;

create or replace function is_editor(p_org_id uuid) returns boolean language sql security definer as $$
  select exists (select 1 from members where org_id = p_org_id and user_id = auth.uid() and role in ('owner','editor'));
$$;

create policy "view own orgs" on organisations for select using (id in (select get_user_org_ids()));
create policy "edit own org" on organisations for update using (is_editor(id));
create policy "view members" on members for select using (org_id in (select get_user_org_ids()));
create policy "manage members" on members for all using (org_id in (select org_id from members where user_id = auth.uid() and role = 'owner'));
create policy "view cats" on categories for select using (org_id in (select get_user_org_ids()));
create policy "manage cats" on categories for all using (is_editor(org_id));
create policy "view fx" on fx_rates for select using (org_id in (select get_user_org_ids()));
create policy "manage fx" on fx_rates for all using (is_editor(org_id));
create policy "view txs" on transactions for select using (org_id in (select get_user_org_ids()));
create policy "manage txs" on transactions for all using (is_editor(org_id));
create policy "view splits" on transaction_splits for select using (transaction_id in (select id from transactions where org_id in (select get_user_org_ids())));
create policy "manage splits" on transaction_splits for all using (transaction_id in (select id from transactions where org_id in (select org_id from members where user_id = auth.uid() and role in ('owner','editor'))));
create policy "view invites" on invitations for select using (org_id in (select get_user_org_ids()));
create policy "manage invites" on invitations for all using (is_editor(org_id));

create or replace function seed_org_defaults(p_org_id uuid) returns void language plpgsql as $$
begin
  insert into categories (org_id, name, type, colour, icon, is_default) values
    (p_org_id, 'Development / Tech', 'expense', '#6366f1', '💻', true),
    (p_org_id, 'Marketing', 'expense', '#f59e0b', '📣', true),
    (p_org_id, 'Registrations / Legal', 'expense', '#8b5cf6', '📝', true),
    (p_org_id, 'Psychologist Fees', 'expense', '#ec4899', '🧠', true),
    (p_org_id, 'Peer Payments', 'expense', '#14b8a6', '👥', true),
    (p_org_id, 'Collaborations', 'expense', '#f97316', '🤝', true),
    (p_org_id, 'Hosting & Tools', 'expense', '#06b6d4', '☁️', true),
    (p_org_id, 'Travel', 'expense', '#84cc16', '✈️', true),
    (p_org_id, 'Operations', 'expense', '#94a3b8', '🏢', true),
    (p_org_id, 'Miscellaneous', 'expense', '#64748b', '📦', true),
    (p_org_id, 'Client Sessions', 'income', '#22c55e', '💼', true),
    (p_org_id, 'Grants & Funding', 'income', '#10b981', '🏦', true),
    (p_org_id, 'Sponsorships', 'income', '#3b82f6', '🎯', true),
    (p_org_id, 'Collaboration Income', 'income', '#a855f7', '🤜', true),
    (p_org_id, 'Other Income', 'income', '#6366f1', '💰', true);
  insert into fx_rates (org_id, from_ccy, to_ccy, rate) values
    (p_org_id, 'EUR', 'INR', 90.00),
    (p_org_id, 'USD', 'INR', 84.00),
    (p_org_id, 'INR', 'INR', 1.00);
end;
$$;

create or replace view split_balances as
select t.org_id, ts.member_id, m.name as member_name,
  sum(case when t.paid_by = ts.member_id then t.amount_inr else 0 end) as total_paid,
  sum(ts.share_amount) as total_owed,
  sum(case when t.paid_by = ts.member_id then t.amount_inr else 0 end) - sum(ts.share_amount) as balance
from transaction_splits ts
join transactions t on t.id = ts.transaction_id
join members m on m.id = ts.member_id
where t.type = 'expense'
group by t.org_id, ts.member_id, m.name;
