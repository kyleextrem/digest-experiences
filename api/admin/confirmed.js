import { requireAdmin } from '../_lib/adminAuth.js';
import { createServiceClient } from '../_lib/supabase.js';
import {
  corsHeaders,
  methodNotAllowed,
  readJsonBody,
  sendJson,
} from '../_lib/http.js';
import { calculateCommercialTotals, commercialInputsFromRow } from '../_lib/commercial.js';
import { z } from 'zod';

const faqSchema = z.object({
  question: z.string().trim().min(1).max(240),
  answer: z.string().trim().min(1).max(2000),
});

const gallerySchema = z.object({
  src: z.string().trim().min(1).max(500),
  alt: z.string().trim().min(1).max(240),
  caption: z.string().trim().max(240).optional(),
});

const upsertSchema = z.object({
  id: z.string().uuid().optional(),
  slug: z.string().trim().min(2).max(80).regex(/^[a-z0-9-]+$/),
  title: z.string().trim().min(1).max(160),
  status: z
    .enum([
      'announced',
      'coming_soon',
      'bookable',
      'sold_out',
      'completed',
      'cancelled',
      'archived',
    ])
    .default('coming_soon'),
  startsAt: z.string().datetime({ offset: true }).optional().nullable().or(z.literal('')),
  endsAt: z.string().datetime({ offset: true }).optional().nullable().or(z.literal('')),
  durationMinutes: z.number().int().positive().max(24 * 60).optional().nullable(),
  venue: z.string().trim().max(200).optional().nullable(),
  locationNotes: z.string().trim().max(500).optional().nullable(),
  summary: z.string().trim().max(2000).optional().default(''),
  intro: z.string().trim().max(2000).optional().default(''),
  body: z.array(z.string().trim().max(4000)).max(20).optional().default([]),
  experienceType: z.string().trim().max(80).optional().nullable(),
  deliveryType: z.enum(['nd_original', 'collaborative', 'sponsored']).optional(),
  partnerId: z.string().uuid().optional().nullable(),
  sponsorName: z.string().trim().max(160).optional().nullable(),
  sponsorLogoUrl: z.string().url().optional().nullable().or(z.literal('')),
  sponsorBlurb: z.string().trim().max(1000).optional().nullable(),
  heroImageUrl: z.string().trim().max(500).optional().nullable(),
  gallery: z.array(gallerySchema).max(20).optional().default([]),
  ticketPriceCents: z.number().int().nonnegative().optional().nullable(),
  currency: z.string().trim().length(3).optional().default('AUD'),
  capacity: z.number().int().positive().max(10000).optional().nullable(),
  whatsIncluded: z.array(z.string().trim().max(240)).max(20).optional().default([]),
  whatToExpect: z.array(z.string().trim().max(240)).max(20).optional().default([]),
  accessibilityNotes: z.string().trim().max(1000).optional().nullable(),
  ageRestriction: z.string().trim().max(120).optional().nullable(),
  whatToBring: z.array(z.string().trim().max(240)).max(20).optional().default([]),
  bookingUrl: z.string().url().optional().nullable().or(z.literal('')),
  bookingProvider: z.enum(['humanitix', 'other_external', 'none']).optional(),
  bookingConditions: z.string().trim().max(2000).optional().nullable(),
  faqs: z.array(faqSchema).max(20).optional().default([]),
  ideaId: z.string().uuid().optional().nullable(),
  pastExperienceId: z.string().uuid().optional().nullable(),
  seoTitle: z.string().trim().max(120).optional().nullable(),
  seoDescription: z.string().trim().max(300).optional().nullable(),
  isPublished: z.boolean().optional(),
  operationalNotes: z.string().trim().max(4000).optional().nullable(),
  promotionalReady: z.boolean().optional(),
  commercialArrangement: z
    .enum([
      'nd_operated',
      'revenue_share',
      'fixed_per_person',
      'fixed_provider_payment',
      'referral_commission',
      'other',
    ])
    .optional(),
  ticketsSold: z.number().int().nonnegative().optional(),
  grossTicketRevenueCents: z.number().int().nonnegative().optional(),
  refundsCents: z.number().int().nonnegative().optional(),
  revenueSharePercent: z.number().min(0).max(100).optional().nullable(),
  providerFeePerPersonCents: z.number().int().nonnegative().optional().nullable(),
  fixedProviderFeeCents: z.number().int().nonnegative().optional().nullable(),
  referralCommissionCents: z.number().int().nonnegative().optional().nullable(),
  ticketingCostsCents: z.number().int().nonnegative().optional(),
  additionalExpensesCents: z.number().int().nonnegative().optional(),
  sponsorshipRevenueCents: z.number().int().nonnegative().optional(),
  providerAllocationCents: z.number().int().optional().nullable(),
  ndContributionCents: z.number().int().optional().nullable(),
  settlementStatus: z
    .enum(['not_started', 'awaiting_provider', 'awaiting_nd', 'settled', 'written_off'])
    .optional(),
  commercialNotes: z.string().trim().max(4000).optional().nullable(),
});

function emptyToNull(value) {
  if (value === '' || value === undefined) return null;
  return value;
}

function assertPublishable(data) {
  if (!data.isPublished) return null;
  if (data.status === 'archived') {
    return 'Archived experiences cannot be published to public listings.';
  }
  if (!data.title?.trim() || !data.slug?.trim() || !data.summary?.trim()) {
    return 'Published experiences need a title, slug and summary.';
  }
  if (['bookable', 'announced'].includes(data.status)) {
    if (!data.startsAt) return 'Bookable experiences need a start date.';
    if (!data.bookingUrl) return 'Bookable experiences need an external booking URL.';
  }
  return null;
}

function toRow(data) {
  return {
    slug: data.slug,
    title: data.title,
    status: data.status,
    starts_at: emptyToNull(data.startsAt),
    ends_at: emptyToNull(data.endsAt),
    duration_minutes: data.durationMinutes ?? null,
    venue: emptyToNull(data.venue),
    location_notes: emptyToNull(data.locationNotes),
    summary: data.summary || '',
    intro: data.intro || '',
    body: data.body || [],
    experience_type: emptyToNull(data.experienceType),
    delivery_type: data.deliveryType || 'nd_original',
    partner_id: data.partnerId || null,
    sponsor_name: emptyToNull(data.sponsorName),
    sponsor_logo_url: emptyToNull(data.sponsorLogoUrl),
    sponsor_blurb: emptyToNull(data.sponsorBlurb),
    hero_image_url: emptyToNull(data.heroImageUrl),
    gallery: data.gallery || [],
    ticket_price_cents: data.ticketPriceCents ?? null,
    currency: data.currency || 'AUD',
    capacity: data.capacity ?? null,
    whats_included: data.whatsIncluded || [],
    what_to_expect: data.whatToExpect || [],
    accessibility_notes: emptyToNull(data.accessibilityNotes),
    age_restriction: emptyToNull(data.ageRestriction),
    what_to_bring: data.whatToBring || [],
    booking_url: emptyToNull(data.bookingUrl),
    booking_provider: data.bookingProvider || 'none',
    booking_conditions: emptyToNull(data.bookingConditions),
    faqs: data.faqs || [],
    idea_id: data.ideaId || null,
    past_experience_id: data.pastExperienceId || null,
    seo_title: emptyToNull(data.seoTitle),
    seo_description: emptyToNull(data.seoDescription),
    is_published: data.isPublished ?? false,
    operational_notes: emptyToNull(data.operationalNotes),
    promotional_ready: data.promotionalReady ?? false,
    commercial_arrangement: data.commercialArrangement || 'nd_operated',
    tickets_sold: data.ticketsSold ?? 0,
    gross_ticket_revenue_cents: data.grossTicketRevenueCents ?? 0,
    refunds_cents: data.refundsCents ?? 0,
    revenue_share_percent: data.revenueSharePercent ?? null,
    provider_fee_per_person_cents: data.providerFeePerPersonCents ?? null,
    fixed_provider_fee_cents: data.fixedProviderFeeCents ?? null,
    referral_commission_cents: data.referralCommissionCents ?? null,
    ticketing_costs_cents: data.ticketingCostsCents ?? 0,
    additional_expenses_cents: data.additionalExpensesCents ?? 0,
    sponsorship_revenue_cents: data.sponsorshipRevenueCents ?? 0,
    provider_allocation_cents: data.providerAllocationCents ?? null,
    nd_contribution_cents: data.ndContributionCents ?? null,
    settlement_status: data.settlementStatus || 'not_started',
    commercial_notes: emptyToNull(data.commercialNotes),
  };
}

export default async function handler(req, res) {
  corsHeaders(res);
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  const auth = await requireAdmin(req);
  if (!auth.ok) {
    sendJson(res, auth.status, { error: auth.error });
    return;
  }

  try {
    const supabase = createServiceClient();

    if (req.method === 'GET') {
      const { data, error } = await supabase
        .from('confirmed_experiences')
        .select(
          '*, partner:experience_partners!confirmed_experiences_partner_id_fkey(id, slug, display_name, business_name, is_active), idea:experience_ideas!confirmed_experiences_idea_id_fkey(id, slug, name)'
        )
        .order('starts_at', { ascending: true, nullsFirst: false });
      if (error) throw error;

      sendJson(res, 200, {
        experiences: (data || []).map((row) => ({
          ...row,
          commercialTotals: calculateCommercialTotals(commercialInputsFromRow(row)),
        })),
      });
      return;
    }

    if (req.method === 'POST' || req.method === 'PATCH') {
      const body = await readJsonBody(req);
      const parsed = upsertSchema.safeParse(body);
      if (!parsed.success) {
        sendJson(res, 400, {
          error: 'Invalid confirmed experience payload',
          details: parsed.error.flatten(),
        });
        return;
      }

      const publishError = assertPublishable(parsed.data);
      if (publishError) {
        sendJson(res, 400, { error: publishError });
        return;
      }

      const row = toRow(parsed.data);

      let result;
      if (parsed.data.id) {
        result = await supabase
          .from('confirmed_experiences')
          .update(row)
          .eq('id', parsed.data.id)
          .select(
            '*, partner:experience_partners!confirmed_experiences_partner_id_fkey(id, slug, display_name, business_name, is_active), idea:experience_ideas!confirmed_experiences_idea_id_fkey(id, slug, name)'
          )
          .single();
      } else {
        result = await supabase
          .from('confirmed_experiences')
          .insert(row)
          .select(
            '*, partner:experience_partners!confirmed_experiences_partner_id_fkey(id, slug, display_name, business_name, is_active), idea:experience_ideas!confirmed_experiences_idea_id_fkey(id, slug, name)'
          )
          .single();
      }

      if (result.error) throw result.error;

      // Keep optional reverse pointer for the "primary" announced session without
      // consuming the idea or its waitlist.
      if (row.idea_id && row.is_published && ['announced', 'bookable', 'coming_soon'].includes(row.status)) {
        await supabase
          .from('experience_ideas')
          .update({ confirmed_experience_id: result.data.id })
          .eq('id', row.idea_id);
      }

      sendJson(res, parsed.data.id ? 200 : 201, {
        experience: {
          ...result.data,
          commercialTotals: calculateCommercialTotals(commercialInputsFromRow(result.data)),
        },
      });
      return;
    }

    methodNotAllowed(res, ['GET', 'POST', 'PATCH']);
  } catch (error) {
    console.error('admin_confirmed_failed', error?.message || 'unknown');
    sendJson(res, 500, { error: 'Unable to manage confirmed experiences' });
  }
}
