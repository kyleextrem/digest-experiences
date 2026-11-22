import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import IdeaCard from '../components/experiences/IdeaCard';
import { fetchManageInterests, updateManagedInterests } from '../lib/api';
import type { ExperienceIdea } from '../lib/types';

const ManageInterests: React.FC = () => {
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const [firstName, setFirstName] = useState('');
  const [ideas, setIdeas] = useState<ExperienceIdea[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'saving' | 'saved' | 'error'>('loading');
  const [message, setMessage] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!token) {
        setStatus('error');
        setMessage('This link is invalid or has expired.');
        return;
      }
      try {
        const data = await fetchManageInterests(token);
        if (cancelled) return;
        setFirstName(data.firstName);
        setIdeas(data.ideas);
        setSelectedIds(data.selectedIdeaIds);
        setStatus('ready');
      } catch (error) {
        if (cancelled) return;
        setStatus('error');
        setMessage(error instanceof Error ? error.message : 'Unable to load interests.');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [token]);

  const handleSave = async () => {
    setStatus('saving');
    try {
      const result = await updateManagedInterests(token, selectedIds);
      setStatus('saved');
      setMessage(result.message);
    } catch (error) {
      setStatus('error');
      setMessage(error instanceof Error ? error.message : 'Unable to save.');
    }
  };

  if (status === 'loading') {
    return (
      <div className="pb-28 px-5 sm:px-6 pt-10 max-w-3xl mx-auto">
        <p className="text-brand-mute">Loading your interests…</p>
      </div>
    );
  }

  if (status === 'error' && ideas.length === 0) {
    return (
      <div className="pb-28 px-5 sm:px-6 pt-10 max-w-3xl mx-auto space-y-6">
        <h1 className="font-display text-4xl text-brand-night">Link issue</h1>
        <p className="text-brand-mute">{message}</p>
        <Link to="/get-involved" className="btn-secondary w-fit">
          Request a new confirmation email
        </Link>
      </div>
    );
  }

  return (
    <div className="pb-28 px-5 sm:px-6">
      <div className="max-w-7xl mx-auto pt-4 md:pt-8">
        <header className="max-w-2xl mb-12 space-y-4">
          <p className="section-kicker">Manage interests</p>
          <h1 className="font-display text-5xl text-brand-night tracking-tight">
            {firstName ? `Hi ${firstName},` : 'Manage interests'}
          </h1>
          <p className="text-brand-mute text-lg leading-relaxed">
            Update what you would turn up for, then save. This link works once.
          </p>
        </header>

        {status === 'saved' ? (
          <div className="max-w-xl space-y-6 border border-brand-line bg-brand-mist/50 p-8">
            <p className="font-display text-2xl italic text-brand-night">{message}</p>
            <Link to="/explore" className="btn-primary w-fit">
              Back to explore
            </Link>
          </div>
        ) : (
          <>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-10">
              {ideas.map((idea) => (
                <IdeaCard
                  key={idea.id}
                  idea={idea}
                  selected={selectedIds.includes(idea.id)}
                  onToggle={(id) =>
                    setSelectedIds((current) =>
                      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
                    )
                  }
                />
              ))}
            </div>
            {status === 'error' ? <p className="text-sm text-red-700 mb-4">{message}</p> : null}
            <button
              type="button"
              onClick={handleSave}
              disabled={status === 'saving'}
              className="btn-primary disabled:opacity-60"
            >
              {status === 'saving' ? 'Saving…' : 'Save interests'}
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default ManageInterests;
