-- Run this SQL in your Supabase Project -> SQL Editor
-- Creates the RoyalCrown chair bookings table used by /api/bookings

create table if not exists public.bookings (
  id text primary key,
  confirmation_code text not null unique,
  client_name text not null,
  client_contact text not null,
  service_id text not null,
  service_name text not null,
  barber_name text not null,
  date text not null,
  time_slot text not null,
  notes text not null default '',
  status text not null default 'confirmed' check (status in ('confirmed', 'completed', 'cancelled')),
  created_at timestamptz not null default now()
);

-- Keep row level security enabled so public anon clients cannot read customer PII directly;
-- the Express server uses SUPABASE_SERVICE_ROLE_KEY on server-side routes only.
alter table public.bookings enable row level security;

create index if not exists bookings_date_idx on public.bookings (date, time_slot);
