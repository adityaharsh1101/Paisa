-- PAISA — Migration 002: Payments & Subscriptions
-- Adds Razorpay payment tracking and subscription management
-- Run after 001_initial.sql

-- Payments table (tracks all Razorpay transactions)
create table payments (
  id uuid primary key default uuid_generate_v4(),
  org_id uuid references organisations(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  
  -- Razorpay references
  razorpay_payment_id text unique,
  razorpay_order_id text not null,
  razorpay_signature text,
  
  -- Payment details
  amount numeric(14,2) not null,
  currency text not null default 'INR',
  status text not null default 'pending', -- pending, authorized, captured, completed, failed, refunded
  
  -- Error tracking (for failed payments)
  error_code text,
  error_description text,
  
  -- Metadata (stores full Razorpay response)
  metadata jsonb,
  
  -- Timestamps
  created_at timestamptz default now(),
  captured_at timestamptz,
  refunded_at timestamptz,
  
  -- Indexes for performance
  constraint valid_status check (status in ('pending', 'authorized', 'captured', 'completed', 'failed', 'refunded'))
);

create index idx_payments_razorpay_payment_id on payments(razorpay_payment_id);
create index idx_payments_razorpay_order_id on payments(razorpay_order_id);
create index idx_payments_user_id on payments(user_id);
create index idx_payments_org_id on payments(org_id);
create index idx_payments_status on payments(status);
create index idx_payments_created_at on payments(created_at desc);

-- Subscriptions table (tracks recurring plans)
create table subscriptions (
  id uuid primary key default uuid_generate_v4(),
  org_id uuid references organisations(id) on delete cascade not null,
  
  -- Plan details
  plan_name text not null, -- 'free', 'pro', 'enterprise'
  plan_amount numeric(14,2) not null,
  billing_cycle text not null default 'monthly', -- monthly, yearly
  
  -- Subscription status
  status text not null default 'active', -- active, cancelled, expired, past_due
  
  -- Razorpay subscription references (if using Razorpay Subscriptions)
  razorpay_subscription_id text,
  razorpay_plan_id text,
  
  -- Billing dates
  current_period_start timestamptz,
  current_period_end timestamptz,
  cancelled_at timestamptz,
  expired_at timestamptz,
  
  -- Metadata
  metadata jsonb,
  
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  
  unique(org_id),
  constraint valid_billing_cycle check (billing_cycle in ('monthly', 'yearly')),
  constraint valid_subscription_status check (status in ('active', 'cancelled', 'expired', 'past_due'))
);

create index idx_subscriptions_org_id on subscriptions(org_id);
create index idx_subscriptions_status on subscriptions(status);
create index idx_subscriptions_period_end on subscriptions(current_period_end);

-- Invoices table (tracks generated invoices)
create table invoices (
  id uuid primary key default uuid_generate_v4(),
  org_id uuid references organisations(id) on delete cascade not null,
  payment_id uuid references payments(id) on delete set null,
  subscription_id uuid references subscriptions(id) on delete set null,
  
  -- Invoice details
  invoice_number text not null unique,
  amount numeric(14,2) not null,
  currency text not null default 'INR',
  
  -- Status
  status text not null default 'draft', -- draft, sent, paid, overdue, cancelled
  
  -- Dates
  issue_date date not null,
  due_date date,
  paid_date timestamptz,
  
  -- PDF storage (if storing generated PDFs)
  pdf_url text,
  
  -- Metadata
  metadata jsonb,
  
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  
  constraint valid_invoice_status check (status in ('draft', 'sent', 'paid', 'overdue', 'cancelled'))
);

create index idx_invoices_org_id on invoices(org_id);
create index idx_invoices_invoice_number on invoices(invoice_number);
create index idx_invoices_status on invoices(status);
create index idx_invoices_due_date on invoices(due_date);

-- Email logs table (tracks sent emails via ZeptoMail)
create table email_logs (
  id uuid primary key default uuid_generate_v4(),
  org_id uuid references organisations(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  
  -- Email details
  recipient_email text not null,
  subject text not null,
  template_name text, -- 'payment_receipt', 'team_invite', 'invoice', etc.
  
  -- ZeptoMail response
  zeptomail_message_id text,
  zeptomail_status text, -- success, failed
  
  -- Metadata
  metadata jsonb,
  
  sent_at timestamptz default now(),
  
  constraint valid_email_status check (zeptomail_status in ('success', 'failed'))
);

create index idx_email_logs_user_id on email_logs(user_id);
create index idx_email_logs_org_id on email_logs(org_id);
create index idx_email_logs_recipient on email_logs(recipient_email);
create index idx_email_logs_sent_at on email_logs(sent_at desc);

-- Enable Row Level Security
alter table payments enable row level security;
alter table subscriptions enable row level security;
alter table invoices enable row level security;
alter table email_logs enable row level security;

-- RLS Policies for payments
create policy "Users can view their org payments"
  on payments for select
  using (org_id in (
    select org_id from members where user_id = auth.uid()
  ));

create policy "Service role can insert payments"
  on payments for insert
  with check (true); -- Allow webhook inserts

create policy "Service role can update payments"
  on payments for update
  using (true);

-- RLS Policies for subscriptions
create policy "Users can view their org subscriptions"
  on subscriptions for select
  using (org_id in (
    select org_id from members where user_id = auth.uid()
  ));

create policy "Service role can manage subscriptions"
  on subscriptions for all
  using (true)
  with check (true);

-- RLS Policies for invoices
create policy "Users can view their org invoices"
  on invoices for select
  using (org_id in (
    select org_id from members where user_id = auth.uid()
  ));

create policy "Service role can manage invoices"
  on invoices for all
  using (true)
  with check (true);

-- RLS Policies for email_logs
create policy "Users can view their org email logs"
  on email_logs for select
  using (org_id in (
    select org_id from members where user_id = auth.uid()
  ));

create policy "Service role can insert email logs"
  on email_logs for insert
  with check (true);

-- Function to auto-update updated_at timestamp
create or replace function update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- Triggers for updated_at
create trigger update_subscriptions_updated_at
  before update on subscriptions
  for each row
  execute function update_updated_at_column();

create trigger update_invoices_updated_at
  before update on invoices
  for each row
  execute function update_updated_at_column();

-- Grant necessary permissions
grant all on table payments to service_role;
grant all on table subscriptions to service_role;
grant all on table invoices to service_role;
grant all on table email_logs to service_role;
