import type { ConfirmedExperience, ExperienceIdea, PastExperience, RegisterPayload } from './types';

async function parseJson<T>(response: Response): Promise<T> {
  const data = await response.json();
  if (!response.ok) {
    throw new Error((data as { error?: string }).error || 'Request failed');
  }
  return data as T;
}

export async function fetchIdeas(): Promise<{
  ideas: ExperienceIdea[];
  categories: { id: string; slug: string; name: string }[];
}> {
  const response = await fetch('/api/experiences/ideas');
  return parseJson(response);
}

export async function fetchConfirmedExperiences(
  scope: 'upcoming' | 'all' = 'upcoming'
): Promise<{ experiences: ConfirmedExperience[] }> {
  const response = await fetch(`/api/experiences/confirmed?scope=${scope}`);
  return parseJson(response);
}

export async function fetchConfirmedExperience(
  slug: string
): Promise<{ experience: ConfirmedExperience }> {
  const response = await fetch(`/api/experiences/confirmed?slug=${encodeURIComponent(slug)}`);
  return parseJson(response);
}

export async function fetchConfirmedForIdea(
  ideaId: string
): Promise<{ experiences: ConfirmedExperience[] }> {
  const response = await fetch(
    `/api/experiences/confirmed?ideaId=${encodeURIComponent(ideaId)}`
  );
  return parseJson(response);
}

export async function fetchPastExperiences(): Promise<{ experiences: PastExperience[] }> {
  const response = await fetch('/api/experiences/past');
  return parseJson(response);
}

export async function fetchPastExperience(slug: string): Promise<{ experience: PastExperience }> {
  const response = await fetch(`/api/experiences/past?slug=${encodeURIComponent(slug)}`);
  return parseJson(response);
}

export async function registerInterests(payload: RegisterPayload) {
  const response = await fetch('/api/experiences/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJson<{ ok: boolean; message: string; devConfirmPath?: string }>(response);
}

export async function confirmInterest(token: string) {
  const response = await fetch('/api/experiences/confirm', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token }),
  });
  return parseJson<{
    ok: boolean;
    message: string;
    firstName?: string;
    interestCount?: number;
    intent?: string;
    devManagePath?: string;
  }>(response);
}

export async function fetchManageInterests(token: string) {
  const response = await fetch(`/api/experiences/manage?token=${encodeURIComponent(token)}`);
  return parseJson<{
    firstName: string;
    selectedIdeaIds: string[];
    ideas: ExperienceIdea[];
  }>(response);
}

export async function updateManagedInterests(token: string, ideaIds: string[]) {
  const response = await fetch('/api/experiences/manage', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token, ideaIds }),
  });
  return parseJson<{ ok: boolean; message: string; interestCount: number }>(response);
}

export async function submitSuggestion(payload: {
  name?: string;
  email?: string;
  suggestion: string;
  website?: string;
}) {
  const response = await fetch('/api/experiences/suggest', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJson<{ ok: boolean; message: string }>(response);
}

export async function submitPartnerEnquiry(payload: {
  name: string;
  email: string;
  organisation?: string;
  collaborationType: string;
  message: string;
  links?: string;
  website?: string;
}) {
  const response = await fetch('/api/partner', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJson<{ ok: boolean; message: string }>(response);
}

export async function adminFetch(path: string, accessToken: string, init?: RequestInit) {
  const response = await fetch(path, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
      ...(init?.headers || {}),
    },
  });
  return parseJson(response);
}
