-- Collaborative experiences upgrade (2027) — PART 1 of 2
-- Additive only. Do not apply to production without explicit approval.
--
-- PostgreSQL requires newly added enum labels to be COMMITTED before they
-- can appear in policies, functions, defaults, or other SQL. Run this file
-- alone in the Supabase SQL Editor, confirm success, then run PART 2:
--   20260402000000_collaborative_experiences_schema.sql
--
-- Safe to re-run: uses IF NOT EXISTS for each label.
-- Does not modify tables, policies, functions, or data.

-- Keep legacy `announced` (app maps it to bookable).
ALTER TYPE public.confirmed_experience_status ADD VALUE IF NOT EXISTS 'coming_soon';
ALTER TYPE public.confirmed_experience_status ADD VALUE IF NOT EXISTS 'bookable';
ALTER TYPE public.confirmed_experience_status ADD VALUE IF NOT EXISTS 'sold_out';
ALTER TYPE public.confirmed_experience_status ADD VALUE IF NOT EXISTS 'archived';
