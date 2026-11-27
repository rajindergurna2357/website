-- Run this once in Supabase → SQL Editor → New query.
create extension if not exists "pgcrypto";

create table if not exists public.orders (
  id                    uuid primary key default gen_random_uuid(),
  created_at            timestamptz not null default now(),
  stripe_session_id     text not null unique,
  stripe_payment_intent text,
  status                text not null default 'paid',          -- paid | pending | refunded | partially_refunded
  fulfillment_status    text not null default 'unfulfilled',   -- unfulfilled | ordered | shipped | delivered
  tracking_number       text,
  customer_email        text,
  customer_name         text,
  customer_phone        text,
  shipping_address      jsonb,
  shipping_method       text,
  items                 jsonb not null default '[]'::jsonb,
  subtotal              integer not null default 0,  -- cents
  shipping_total        integer not null default 0,
  discount_total        integer not null default 0,
  tax_total             integer not null default 0,
  total                 integer not null default 0,
  currency              text not null default 'aud',
  notes                 text
);

create index if not exists orders_created_at_idx on public.orders (created_at desc);
create index if not exists orders_email_idx on public.orders (customer_email);
create index if not exists orders_payment_intent_idx on public.orders (stripe_payment_intent);

-- Lock the table down: only the server (service-role key) can read/write.
alter table public.orders enable row level security;
