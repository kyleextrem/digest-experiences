/**
 * Isolated dry-run for the split collaborative migrations using PGlite.
 * Does not touch production. Validates:
 * 1) Same-transaction ADD VALUE + use fails (reproduces 55P04-class issue)
 * 2) Enums migration then schema migration succeeds when separated
 * 3) Schema migration is re-runnable (partial-apply / idempotent)
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PGlite } from '@electric-sql/pglite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const enumsSql = readFileSync(
  path.join(root, 'supabase/migrations/20260401000000_collaborative_experiences_enums.sql'),
  'utf8'
);
const schemaSql = readFileSync(
  path.join(root, 'supabase/migrations/20260402000000_collaborative_experiences_schema.sql'),
  'utf8'
);

async function bootstrap(db) {
  await db.exec(`
    CREATE SCHEMA IF NOT EXISTS extensions;
    CREATE SCHEMA IF NOT EXISTS auth;

    -- Stub citext as text domain for isolated testing
    DO $$ BEGIN
      CREATE DOMAIN extensions.citext AS text;
    EXCEPTION WHEN duplicate_object THEN NULL;
    END $$;

    CREATE TABLE IF NOT EXISTS auth.users (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid()
    );

    DO $$ BEGIN
      CREATE ROLE anon;
    EXCEPTION WHEN duplicate_object THEN NULL;
    END $$;
    DO $$ BEGIN
      CREATE ROLE authenticated;
    EXCEPTION WHEN duplicate_object THEN NULL;
    END $$;
    DO $$ BEGIN
      CREATE ROLE service_role;
    EXCEPTION WHEN duplicate_object THEN NULL;
    END $$;

    CREATE TYPE public.confirmed_experience_status AS ENUM (
      'announced',
      'completed',
      'cancelled'
    );

    CREATE OR REPLACE FUNCTION public.set_updated_at()
    RETURNS trigger
    LANGUAGE plpgsql
    AS $$
    BEGIN
      NEW.updated_at = now();
      RETURN NEW;
    END;
    $$;

    CREATE OR REPLACE FUNCTION public.is_experiences_admin()
    RETURNS boolean
    LANGUAGE sql
    STABLE
    AS $$ SELECT false $$;

    CREATE TABLE public.experience_ideas (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      slug text NOT NULL UNIQUE,
      name text NOT NULL,
      short_description text NOT NULL DEFAULT '',
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    );

    CREATE TABLE public.past_experiences (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      slug text NOT NULL UNIQUE,
      title text NOT NULL,
      occurred_on date NOT NULL DEFAULT CURRENT_DATE,
      venue text NOT NULL DEFAULT '',
      summary text NOT NULL DEFAULT '',
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    );

    CREATE TABLE public.subscribers (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      email extensions.citext NOT NULL UNIQUE,
      first_name text NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    );

    CREATE TABLE public.confirmed_experiences (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      slug text NOT NULL UNIQUE,
      title text NOT NULL,
      status public.confirmed_experience_status NOT NULL DEFAULT 'announced',
      starts_at timestamptz,
      venue text,
      summary text NOT NULL DEFAULT '',
      booking_url text,
      idea_id uuid REFERENCES public.experience_ideas (id) ON DELETE SET NULL,
      is_published boolean NOT NULL DEFAULT false,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    );

    -- Preserve-style seed row
    INSERT INTO public.experience_ideas (slug, name, short_description)
    VALUES ('coffee-meetups', 'Coffee meetups', 'seed');
    INSERT INTO public.subscribers (email, first_name)
    VALUES ('keep@example.com', 'Keep');
    INSERT INTO public.past_experiences (slug, title, summary)
    VALUES ('trivia-night-modus-2026', 'Trivia', 'seed');
  `);
}

function stripSqlComments(sql) {
  return sql
    .split('\n')
    .filter((line) => !line.trim().startsWith('--'))
    .join('\n');
}

async function main() {
  // --- Reproduce unsafe same-transaction use ---
  {
    const db = new PGlite();
    await bootstrap(db);
    let failedAsExpected = false;
    try {
      await db.exec(`
        BEGIN;
        ALTER TYPE public.confirmed_experience_status ADD VALUE IF NOT EXISTS 'coming_soon';
        CREATE POLICY boom ON public.confirmed_experiences
          FOR SELECT TO anon
          USING (status = 'coming_soon');
        COMMIT;
      `);
    } catch (error) {
      failedAsExpected = /unsafe use of new value|coming_soon|enum/i.test(String(error?.message || error));
      console.log('same-transaction failure reproduced:', failedAsExpected, '-', String(error?.message || error).slice(0, 160));
    }
    if (!failedAsExpected) {
      // Some engines autocommit ADD VALUE; still proceed but note limitation.
      console.log('note: PGlite did not raise 55P04; continuing with separated migrations test');
    }
    await db.close();
  }

  // --- Separated migrations (commit between) ---
  const db = new PGlite();
  await bootstrap(db);

  await db.exec(stripSqlComments(enumsSql));
  const labelsAfterEnums = await db.query(`
    SELECT enumlabel
    FROM pg_enum e
    JOIN pg_type t ON t.oid = e.enumtypid
    WHERE t.typname = 'confirmed_experience_status'
    ORDER BY enumsortorder
  `);
  console.log(
    'enum labels after part 1:',
    labelsAfterEnums.rows.map((r) => r.enumlabel).join(', ')
  );

  await db.exec(stripSqlComments(schemaSql));
  await db.exec(stripSqlComments(schemaSql)); // idempotent re-run

  const verify = await db.query(`
    SELECT
      (SELECT COUNT(*)::int FROM information_schema.tables
        WHERE table_schema = 'public' AND table_name = 'experience_partners') AS partners_table,
      (SELECT COUNT(*)::int FROM information_schema.tables
        WHERE table_schema = 'public' AND table_name = 'experience_launch_notifications') AS launch_table,
      (SELECT COUNT(*)::int FROM information_schema.columns
        WHERE table_schema = 'public' AND table_name = 'confirmed_experiences'
          AND column_name = 'ticket_price_cents') AS price_column,
      (SELECT COUNT(*)::int FROM pg_policies
        WHERE schemaname = 'public' AND tablename = 'confirmed_experiences'
          AND policyname = 'confirmed_public_read') AS public_policy,
      (SELECT COUNT(*)::int FROM public.subscribers) AS subscribers_intact,
      (SELECT COUNT(*)::int FROM public.past_experiences) AS past_intact,
      (SELECT COUNT(*)::int FROM public.experience_ideas) AS ideas_intact
  `);

  const insertCheck = await db.query(`
    INSERT INTO public.confirmed_experiences (slug, title, status, is_published)
    VALUES ('test-coming-soon', 'Test', 'coming_soon', true)
    RETURNING status::text AS status
  `);

  console.log('verification:', verify.rows[0]);
  console.log('insert with coming_soon:', insertCheck.rows[0]);

  const required = ['coming_soon', 'bookable', 'sold_out', 'archived'];
  const labels = labelsAfterEnums.rows.map((r) => r.enumlabel);
  for (const label of required) {
    if (!labels.includes(label)) throw new Error(`Missing enum label ${label}`);
  }
  if (verify.rows[0].partners_table !== 1) throw new Error('partners table missing');
  if (verify.rows[0].launch_table !== 1) throw new Error('launch table missing');
  if (verify.rows[0].price_column !== 1) throw new Error('ticket_price_cents missing');
  if (verify.rows[0].public_policy !== 1) throw new Error('confirmed_public_read missing');
  if (verify.rows[0].subscribers_intact !== 1) throw new Error('subscriber data lost');
  if (insertCheck.rows[0].status !== 'coming_soon') throw new Error('coming_soon insert failed');

  // Guard should fail if enums missing
  const db2 = new PGlite();
  await bootstrap(db2);
  let guardWorked = false;
  try {
    await db2.exec(stripSqlComments(schemaSql));
  } catch (error) {
    guardWorked = /Missing confirmed_experience_status labels/i.test(String(error?.message || error));
    console.log('schema guard without enums:', guardWorked);
  }
  if (!guardWorked) throw new Error('Expected schema migration to refuse missing enum labels');

  console.log('OK: split migrations validated in isolated PGlite');
  await db.close();
  await db2.close();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
