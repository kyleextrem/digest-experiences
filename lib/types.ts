import type { ConfirmedExperienceStatus } from './experienceStatus';
import type { CommercialArrangementType } from './commercial';

export type IdeaStatus =
  | 'exploring'
  | 'gaining_interest'
  | 'planning'
  | 'announced'
  | 'completed'
  | 'archived';

export type PopularitySignal = 'new' | 'early' | 'growing' | 'high';

export type PastRecapLayout = 'photo-led' | 'story-led' | 'graphic-led';

export type ExperienceDeliveryType = 'nd_original' | 'collaborative' | 'sponsored';

export type BookingProvider = 'humanitix' | 'other_external' | 'none';

export type SettlementStatus =
  | 'not_started'
  | 'awaiting_provider'
  | 'awaiting_nd'
  | 'settled'
  | 'written_off';

export interface ExperienceCategory {
  id: string;
  slug: string;
  name: string;
  sort_order?: number;
}

export interface ExperienceIdea {
  id: string;
  slug: string;
  name: string;
  short_description: string;
  status: IdeaStatus;
  icon_key: string;
  image_url?: string | null;
  sort_order?: number;
  category?: ExperienceCategory | null;
  popularity?: PopularitySignal;
  interestCount?: number | null;
  /** Related published sessions for this ongoing idea. */
  relatedExperiences?: ConfirmedExperience[];
}

export interface ExperiencePartnerPublic {
  id: string;
  slug: string;
  display_name: string;
  business_name?: string;
  logo_url?: string | null;
  website_url?: string | null;
  public_description?: string;
}

export interface ExperienceFaq {
  question: string;
  answer: string;
}

export interface ExperienceGalleryPhoto {
  src: string;
  alt: string;
  caption?: string;
}

export interface ConfirmedExperience {
  id: string;
  slug: string;
  title: string;
  status: ConfirmedExperienceStatus;
  starts_at?: string | null;
  ends_at?: string | null;
  duration_minutes?: number | null;
  venue?: string | null;
  location_notes?: string | null;
  summary: string;
  intro?: string;
  body?: string[];
  experience_type?: string | null;
  delivery_type?: ExperienceDeliveryType;
  partner?: ExperiencePartnerPublic | null;
  sponsor_name?: string | null;
  sponsor_logo_url?: string | null;
  sponsor_blurb?: string | null;
  hero_image_url?: string | null;
  gallery?: ExperienceGalleryPhoto[];
  ticket_price_cents?: number | null;
  currency?: string;
  capacity?: number | null;
  whats_included?: string[];
  what_to_expect?: string[];
  accessibility_notes?: string | null;
  age_restriction?: string | null;
  what_to_bring?: string[];
  booking_url?: string | null;
  booking_provider?: BookingProvider;
  booking_conditions?: string | null;
  faqs?: ExperienceFaq[];
  idea_id?: string | null;
  idea?: Pick<ExperienceIdea, 'id' | 'slug' | 'name'> | null;
  past_experience_id?: string | null;
  seo_title?: string | null;
  seo_description?: string | null;
  is_published?: boolean;
}

/** Admin-only commercial + operational fields. Never send to public clients. */
export interface ConfirmedExperienceAdmin extends ConfirmedExperience {
  partner_id?: string | null;
  operational_notes?: string | null;
  promotional_ready?: boolean;
  commercial_arrangement?: CommercialArrangementType;
  tickets_sold?: number;
  gross_ticket_revenue_cents?: number;
  refunds_cents?: number;
  revenue_share_percent?: number | null;
  provider_fee_per_person_cents?: number | null;
  fixed_provider_fee_cents?: number | null;
  referral_commission_cents?: number | null;
  ticketing_costs_cents?: number;
  additional_expenses_cents?: number;
  sponsorship_revenue_cents?: number;
  provider_allocation_cents?: number | null;
  nd_contribution_cents?: number | null;
  settlement_status?: SettlementStatus;
  commercial_notes?: string | null;
}

export interface PastExperience {
  id: string;
  slug: string;
  title: string;
  occurred_on: string;
  venue: string;
  summary: string;
  attendee_note?: string | null;
  ticket_note?: string | null;
  image_url?: string | null;
  sort_order?: number;
  hero_image_url?: string | null;
  body?: string[] | null;
  collaborators?: PastRecapCollaborator[] | null;
  gallery?: PastRecapPhoto[] | null;
  cta_label?: string | null;
  cta_href?: string | null;
  layout_key?: PastRecapLayout | null;
  seo_title?: string | null;
  seo_description?: string | null;
}

export interface PastRecapCollaborator {
  name: string;
  role?: string;
}

export interface PastRecapPhoto {
  src: string;
  alt: string;
  caption?: string;
}

export interface PastRecapCta {
  label: string;
  href: string;
  supporting?: string;
}

export interface PastExperienceRecap {
  slug: string;
  title: string;
  occurredOn: string;
  venue: string;
  summary: string;
  attendeeNote?: string;
  ticketNote?: string;
  layout: PastRecapLayout;
  seoTitle: string;
  seoDescription: string;
  hero?: PastRecapPhoto;
  gallery?: PastRecapPhoto[];
  body: string[];
  details?: string[];
  collaborators?: PastRecapCollaborator[];
  cta: PastRecapCta;
  relatedSlugs?: string[];
  /** Internal editorial notes — never render on the public page. */
  approvalNotes?: string[];
}

export interface RegisterPayload {
  firstName: string;
  email: string;
  ideaIds: string[];
  marketingConsent: true;
  website?: string;
}
