export type IdeaStatus =
  | 'exploring'
  | 'gaining_interest'
  | 'planning'
  | 'announced'
  | 'completed'
  | 'archived';

export type PopularitySignal = 'new' | 'early' | 'growing' | 'high';

export type PastRecapLayout = 'photo-led' | 'story-led' | 'graphic-led';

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
