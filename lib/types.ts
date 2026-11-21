export type IdeaStatus =
  | 'exploring'
  | 'gaining_interest'
  | 'planning'
  | 'announced'
  | 'completed'
  | 'archived';

export type PopularitySignal = 'new' | 'early' | 'growing' | 'high';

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
}

export interface RegisterPayload {
  firstName: string;
  email: string;
  ideaIds: string[];
  marketingConsent: true;
  website?: string;
}
