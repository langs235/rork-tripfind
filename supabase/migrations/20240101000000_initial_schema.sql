-- TripFind initial schema
-- Run this in the Supabase SQL editor or via `supabase db push`

-- Enable UUID generation
create extension if not exists "pgcrypto";

-- ============================================================
-- media_inputs
-- Stores images/TikToks uploaded by users for destination detection
-- ============================================================
create table if not exists media_inputs (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references auth.users(id) on delete cascade,
  type           text not null check (type in ('image', 'tiktok')),
  source_url     text not null,
  storage_path   text,
  processing_status text not null default 'pending'
                    check (processing_status in ('pending', 'processing', 'completed', 'failed')),
  detected_place text,
  detection_status text check (detection_status in ('completed', 'needs_confirmation', 'failed')),
  reasoning      text,
  signal_types   text[],
  alternative_locations text[],
  created_at     timestamptz not null default now()
);

alter table media_inputs enable row level security;

create policy "Users can manage their own media inputs"
  on media_inputs for all
  using (auth.uid() = user_id);

-- ============================================================
-- trip_requests
-- One row per trip planning request submitted by the user.
-- n8n picks up rows with status='pending_inventory' and
-- updates them to 'completed' or 'failed'.
-- ============================================================
create table if not exists trip_requests (
  id                       uuid primary key default gen_random_uuid(),
  user_id                  uuid not null references auth.users(id) on delete cascade,
  destination_name         text not null,
  destination_country      text not null,
  destination_lat          numeric,
  destination_lng          numeric,
  profile_travel_styles    text[],
  profile_budget_per_person numeric,
  profile_usual_trip_duration text,
  profile_travel_group     text,
  filter_start_date        date,
  filter_end_date          date,
  filter_budget_eur        numeric,
  filter_vibe              text,
  filter_pace              text check (filter_pace in ('chill', 'balanced', 'packed')),
  created_from             text check (created_from in ('image', 'tiktok')),
  status                   text not null default 'pending_inventory'
                             check (status in ('pending_inventory', 'processing_inventory', 'completed', 'failed')),
  departure_airport        text,
  activities_enabled       boolean not null default true,
  created_at               timestamptz not null default now()
);

alter table trip_requests enable row level security;

create policy "Users can manage their own trip requests"
  on trip_requests for all
  using (auth.uid() = user_id);

-- Index for n8n worker polling
create index if not exists trip_requests_status_idx
  on trip_requests (status, created_at);

-- ============================================================
-- trip_bundles
-- Three bundles per trip_request: cheapest, best-fit, best-value.
-- Written by n8n; read-only for app users.
-- ============================================================
create table if not exists trip_bundles (
  id                    uuid primary key default gen_random_uuid(),
  trip_request_id       uuid not null references trip_requests(id) on delete cascade,
  bundle_type           text not null check (bundle_type in ('cheapest', 'best-fit', 'best-value')),
  destination_name      text not null,
  destination_country   text not null,
  total_price_eur       numeric not null,
  per_person_eur        numeric not null,
  transport_provider    text,
  transport_title       text,
  transport_price_eur   numeric,
  transport_booking_url text,
  stay_provider         text,
  stay_title            text,
  stay_price_eur        numeric,
  stay_booking_url      text,
  activities_enabled    boolean not null default true,
  activities            jsonb,       -- ActivityItem[]
  score_breakdown       jsonb,       -- Record<string, number>
  trip_title            text,
  trip_summary          text,
  why_this_fits         text,
  itinerary             jsonb,       -- ItineraryDay[]
  created_at            timestamptz not null default now(),
  unique (trip_request_id, bundle_type)
);

alter table trip_bundles enable row level security;

-- App users can read bundles that belong to their own requests
create policy "Users can read their own trip bundles"
  on trip_bundles for select
  using (
    exists (
      select 1 from trip_requests
      where trip_requests.id = trip_bundles.trip_request_id
        and trip_requests.user_id = auth.uid()
    )
  );

create index if not exists trip_bundles_request_idx
  on trip_bundles (trip_request_id);

-- ============================================================
-- trip_reviews
-- User reviews for trips they have taken.
-- ============================================================
create table if not exists trip_reviews (
  id                  uuid primary key default gen_random_uuid(),
  user_id             uuid not null references auth.users(id) on delete cascade,
  trip_request_id     uuid references trip_requests(id) on delete set null,
  bundle_id           uuid references trip_bundles(id) on delete set null,
  destination_name    text not null,
  destination_country text not null,
  rating              smallint not null check (rating between 1 and 5),
  headline            text,
  content             text,
  created_at          timestamptz not null default now()
);

alter table trip_reviews enable row level security;

create policy "Users can manage their own reviews"
  on trip_reviews for all
  using (auth.uid() = user_id);

-- Allow anyone to read reviews (for destination detail pages)
create policy "Reviews are publicly readable"
  on trip_reviews for select
  using (true);

create index if not exists trip_reviews_user_idx
  on trip_reviews (user_id, created_at desc);

create index if not exists trip_reviews_destination_idx
  on trip_reviews (destination_name, destination_country);

-- ============================================================
-- Realtime
-- Enable Supabase Realtime on trip_requests so the generating
-- screen can listen for status changes without polling.
-- Run in the Supabase dashboard: Database → Replication
-- or uncomment below (requires Supabase CLI 1.x):
-- ============================================================
-- alter publication supabase_realtime add table trip_requests;
