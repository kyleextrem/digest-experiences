import { createServiceClient } from './supabase.js';

/**
 * Shared DB-backed rate limit for Vercel serverless.
 * Returns { allowed: boolean, remaining: number }
 */
export async function enforceRateLimit({ key, limit, windowSeconds }) {
  const supabase = createServiceClient();
  const now = new Date();
  const windowStartIso = new Date(
    Math.floor(now.getTime() / (windowSeconds * 1000)) * windowSeconds * 1000
  ).toISOString();

  const { data: existing, error: readError } = await supabase
    .from('rate_limit_buckets')
    .select('bucket_key, window_started_at, hit_count')
    .eq('bucket_key', key)
    .maybeSingle();

  if (readError) {
    throw readError;
  }

  if (!existing || existing.window_started_at !== windowStartIso) {
    const { error: upsertError } = await supabase.from('rate_limit_buckets').upsert(
      {
        bucket_key: key,
        window_started_at: windowStartIso,
        hit_count: 1,
      },
      { onConflict: 'bucket_key' }
    );
    if (upsertError) throw upsertError;
    return { allowed: true, remaining: limit - 1 };
  }

  if (existing.hit_count >= limit) {
    return { allowed: false, remaining: 0 };
  }

  const { error: updateError } = await supabase
    .from('rate_limit_buckets')
    .update({ hit_count: existing.hit_count + 1 })
    .eq('bucket_key', key)
    .eq('window_started_at', windowStartIso);

  if (updateError) throw updateError;
  return { allowed: true, remaining: limit - existing.hit_count - 1 };
}
