-- WATERPRO-ONLY ADDITION for the existing upgraded Jigar app.
-- Run once in the same Supabase project after taking a backup. Safe to rerun.
-- Requires je_set_updated_at() from the existing upgrade migration.
-- Only creates the WaterPro table, indexes, RLS and its timestamp trigger.
-- Does not read, backfill, update or delete existing business documents.

-- WaterPro: separate brand-specific quotation history. Never enters Sales Register.
create table if not exists public.waterpro_quotations (
  id text primary key,
  quotation_no text not null,
  quotation_date date not null,
  customer_name text not null,
  grand_total numeric(16,2) not null default 0,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists waterpro_quotations_number_idx on public.waterpro_quotations(lower(quotation_no));
create index if not exists waterpro_quotations_date_idx on public.waterpro_quotations(quotation_date desc);
alter table public.waterpro_quotations enable row level security;
-- Browser access is denied by default. Authenticated server routes check owner writes.
do $$ begin
  if not exists (select 1 from pg_trigger where tgname='waterpro_quotations_updated_at' and tgrelid='public.waterpro_quotations'::regclass and not tgisinternal) then
    create trigger waterpro_quotations_updated_at before update on public.waterpro_quotations
    for each row execute function public.je_set_updated_at();
  end if;
end $$;
