-- Run once in the Supabase SQL editor (free tier). Anonymous, no personal data.
create table if not exists public.survey_responses (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  would_pay_explained text not null check (would_pay_explained in ('yes','maybe','no')),
  max_fee_inr smallint not null check (max_fee_inr between 0 and 60),
  scenario text not null check (scenario in ('chai','commute','campus')),
  won boolean,
  mandate smallint check (mandate between 0 and 100)
);
-- Lock the table: only the server-side service-role key (used by /api/survey) can read or write.
alter table public.survey_responses enable row level security;
