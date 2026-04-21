create extension if not exists pgcrypto;

create table if not exists public.contact_submissions (
  id uuid primary key default gen_random_uuid(),
  display_name text not null,
  contact_method text not null check (contact_method in ('email', 'phone', 'text', 'none')),
  contact_value text,
  safe_contact_time text,
  message text not null,
  consent_to_submit boolean not null default false,
  safe_mode_used boolean not null default false,
  created_at timestamptz not null default now(),
  constraint contact_value_required_when_reply_requested
    check (contact_method = 'none' or contact_value is not null)
);

alter table public.contact_submissions enable row level security;

create index if not exists contact_submissions_created_at_idx
  on public.contact_submissions (created_at desc);
