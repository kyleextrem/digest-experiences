import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminLogin from './AdminLogin';
import AdminExperiencesPanel from '../../components/admin/AdminExperiencesPanel';
import { adminFetch } from '../../lib/api';
import { getSupabaseBrowserClient } from '../../lib/supabaseBrowser';
import { statusLabel } from '../../lib/status';
import type { IdeaStatus } from '../../lib/types';

interface Overview {
  totalSubscribers: number;
  pendingConfirmations: number;
  totalConfirmedInterests: number;
  generalWaitlistCount: number;
  interestByActivity: {
    idea_id: string;
    slug: string;
    name: string;
    status: IdeaStatus;
    interest_count: number;
  }[];
  mostPopular: {
    idea_id: string;
    name: string;
    interest_count: number;
  }[];
  recentSignups: {
    id: string;
    first_name: string;
    email: string;
    created_at: string;
  }[];
  newPartnerEnquiries: {
    id: string;
    name: string;
    email: string;
    collaboration_type: string;
    created_at: string;
  }[];
  unreviewedSuggestions: {
    id: string;
    suggestion: string;
    name: string | null;
    created_at: string;
  }[];
}

const AdminHome: React.FC = () => {
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [overview, setOverview] = useState<Overview | null>(null);
  const [ideas, setIdeas] = useState<
    { id: string; name: string; status: IdeaStatus; is_published: boolean; interest?: number }[]
  >([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const refreshSession = useCallback(async () => {
    try {
      const supabase = getSupabaseBrowserClient();
      const { data } = await supabase.auth.getSession();
      setAccessToken(data.session?.access_token || null);
    } catch {
      setAccessToken(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Recovery emails may land on /admin; keep the hash and send users to the reset form.
    if (typeof window !== 'undefined' && window.location.hash.includes('type=recovery')) {
      window.location.replace(`/admin/reset-password${window.location.hash}`);
      return;
    }
    refreshSession();
  }, [refreshSession]);

  useEffect(() => {
    if (!accessToken) return;
    let cancelled = false;
    (async () => {
      try {
        const [overviewData, ideasData] = await Promise.all([
          adminFetch('/api/admin/overview', accessToken) as Promise<Overview>,
          adminFetch('/api/admin/ideas', accessToken) as Promise<{
            ideas: { id: string; name: string; status: IdeaStatus; is_published: boolean }[];
          }>,
        ]);
        if (cancelled) return;
        setOverview(overviewData);
        const interestMap = new Map(
          overviewData.interestByActivity.map((row) => [row.idea_id, row.interest_count])
        );
        setIdeas(
          ideasData.ideas.map((idea) => ({
            ...idea,
            interest: interestMap.get(idea.id) || 0,
          }))
        );
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to load admin data');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [accessToken]);

  const updateIdeaStatus = async (id: string, status: IdeaStatus) => {
    if (!accessToken) return;
    await adminFetch('/api/admin/ideas', accessToken, {
      method: 'PATCH',
      body: JSON.stringify({ id, status }),
    });
    setIdeas((current) => current.map((idea) => (idea.id === id ? { ...idea, status } : idea)));
  };

  const signOut = async () => {
    const supabase = getSupabaseBrowserClient();
    await supabase.auth.signOut();
    setAccessToken(null);
    setOverview(null);
  };

  if (loading) {
    return <div className="px-6 py-24 text-gray-400">Loading…</div>;
  }

  if (!accessToken) {
    return <AdminLogin onSignedIn={refreshSession} />;
  }

  return (
    <div className="px-6 pb-24 max-w-7xl mx-auto pt-8 space-y-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-serif">Experiences admin</h1>
          <p className="text-sm text-gray-500 mt-2">Lightweight management — not a CRM.</p>
        </div>
        <button
          type="button"
          onClick={signOut}
          className="text-[10px] uppercase tracking-widest font-black border border-soft px-4 py-2"
        >
          Sign out
        </button>
      </div>

      {error ? <p className="text-sm text-red-700">{error}</p> : null}

      {overview ? (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <StatCard label="Confirmed subscribers" value={String(overview.totalSubscribers)} />
            <StatCard
              label="Pending confirmations"
              value={String(overview.pendingConfirmations ?? 0)}
            />
            <StatCard
              label="Confirmed interest selections"
              value={String(overview.totalConfirmedInterests ?? 0)}
            />
            <StatCard
              label="General waitlist"
              value={String(overview.generalWaitlistCount ?? 0)}
              detail="Confirmed, no activity picks"
            />
            <StatCard
              label="Most popular"
              value={overview.mostPopular[0]?.name || '—'}
              detail={
                overview.mostPopular[0]
                  ? `${overview.mostPopular[0].interest_count} unique interested`
                  : undefined
              }
            />
            <StatCard
              label="Open enquiries"
              value={String(overview.newPartnerEnquiries.length + overview.unreviewedSuggestions.length)}
              detail={`${overview.newPartnerEnquiries.length} partners · ${overview.unreviewedSuggestions.length} suggestions`}
            />
          </div>

          <section className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-2xl font-serif">Interest by activity</h2>
              <a
                href="/api/admin/waitlist?format=csv"
                className="text-[10px] uppercase tracking-widest font-black editorial-link"
                onClick={async (event) => {
                  event.preventDefault();
                  const response = await fetch('/api/admin/waitlist?format=csv', {
                    headers: { Authorization: `Bearer ${accessToken}` },
                  });
                  const blob = await response.blob();
                  const url = URL.createObjectURL(blob);
                  const anchor = document.createElement('a');
                  anchor.href = url;
                  anchor.download = 'experiences-waitlist.csv';
                  anchor.click();
                  URL.revokeObjectURL(url);
                }}
              >
                Export waitlist CSV
              </a>
            </div>
            <div className="border border-soft divide-y divide-[rgba(15,15,15,0.06)]">
              {overview.interestByActivity.map((row) => (
                <div key={row.idea_id} className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
                  <div>
                    <p className="font-medium">{row.name}</p>
                    <p className="text-gray-400 text-xs">{statusLabel(row.status)}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-serif text-xl">{row.interest_count}</p>
                    <p className="text-[10px] uppercase tracking-widest text-gray-400">unique</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="grid lg:grid-cols-2 gap-8">
            <div className="space-y-4">
              <h2 className="text-2xl font-serif">Recent signups</h2>
              <div className="border border-soft divide-y divide-[rgba(15,15,15,0.06)]">
                {overview.recentSignups.map((row) => (
                  <div key={row.id} className="px-4 py-3 text-sm">
                    <p className="font-medium">
                      {row.first_name} · {row.email}
                    </p>
                    <p className="text-xs text-gray-400">
                      {new Date(row.created_at).toLocaleString('en-AU')}
                    </p>
                  </div>
                ))}
                {overview.recentSignups.length === 0 ? (
                  <p className="px-4 py-6 text-sm text-gray-400">No verified signups yet.</p>
                ) : null}
              </div>
            </div>
            <div className="space-y-4">
              <h2 className="text-2xl font-serif">Partner enquiries</h2>
              <div className="border border-soft divide-y divide-[rgba(15,15,15,0.06)]">
                {overview.newPartnerEnquiries.map((row) => (
                  <div key={row.id} className="px-4 py-3 text-sm">
                    <p className="font-medium">
                      {row.name} · {row.collaboration_type}
                    </p>
                    <p className="text-xs text-gray-400">{row.email}</p>
                  </div>
                ))}
                {overview.newPartnerEnquiries.length === 0 ? (
                  <p className="px-4 py-6 text-sm text-gray-400">No new enquiries.</p>
                ) : null}
              </div>
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-serif">Unreviewed suggestions</h2>
            <div className="border border-soft divide-y divide-[rgba(15,15,15,0.06)]">
              {overview.unreviewedSuggestions.map((row) => (
                <div key={row.id} className="px-4 py-3 text-sm space-y-2">
                  <p className="font-light">{row.suggestion}</p>
                  <p className="text-xs text-gray-400">{row.name || 'Anonymous'}</p>
                  <button
                    type="button"
                    className="text-[10px] uppercase tracking-widest font-black"
                    onClick={async () => {
                      await adminFetch('/api/admin/suggestions', accessToken, {
                        method: 'PATCH',
                        body: JSON.stringify({ id: row.id, status: 'reviewed' }),
                      });
                      setOverview((current) =>
                        current
                          ? {
                              ...current,
                              unreviewedSuggestions: current.unreviewedSuggestions.filter(
                                (item) => item.id !== row.id
                              ),
                            }
                          : current
                      );
                    }}
                  >
                    Mark reviewed
                  </button>
                </div>
              ))}
              {overview.unreviewedSuggestions.length === 0 ? (
                <p className="px-4 py-6 text-sm text-gray-400">No unreviewed suggestions.</p>
              ) : null}
            </div>
          </section>
        </>
      ) : null}

      <section className="space-y-4">
        <h2 className="text-2xl font-serif">Idea statuses</h2>
        <div className="border border-soft divide-y divide-[rgba(15,15,15,0.06)]">
          {ideas.map((idea) => (
            <div key={idea.id} className="px-4 py-4 flex flex-col md:flex-row md:items-center gap-3 justify-between">
              <div>
                <p className="font-medium">{idea.name}</p>
                <p className="text-xs text-gray-400">
                  {idea.interest || 0} interests · {idea.is_published ? 'Published' : 'Hidden'}
                </p>
              </div>
              <select
                value={idea.status}
                onChange={(event) => updateIdeaStatus(idea.id, event.target.value as IdeaStatus)}
                className="border border-soft px-3 py-2 text-sm bg-brand-paper"
              >
                {(
                  [
                    'exploring',
                    'gaining_interest',
                    'planning',
                    'announced',
                    'completed',
                    'archived',
                  ] as IdeaStatus[]
                ).map((status) => (
                  <option key={status} value={status}>
                    {statusLabel(status)}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>
      </section>

      <AdminExperiencesPanel accessToken={accessToken} ideas={ideas} />

      <p className="text-sm text-gray-400">
        Public archive: <Link to="/past">/past</Link> · Upcoming: <Link to="/events">/events</Link>
      </p>
    </div>
  );
};

const StatCard: React.FC<{ label: string; value: string; detail?: string }> = ({
  label,
  value,
  detail,
}) => (
  <div className="border border-soft p-5 space-y-2 bg-brand-paper">
    <p className="text-[10px] uppercase tracking-widest font-black text-gray-400">{label}</p>
    <p className="text-2xl font-serif leading-tight">{value}</p>
    {detail ? <p className="text-xs text-gray-400">{detail}</p> : null}
  </div>
);

export default AdminHome;
