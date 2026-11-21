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
      <div className="pb-32 px-6 pt-24 max-w-3xl mx-auto">
        <p className="text-gray-400 font-light">Loading your interests…</p>
      </div>
    );
  }

  if (status === 'error' && ideas.length === 0) {
    return (
      <div className="pb-32 px-6 pt-24 max-w-3xl mx-auto space-y-6">
        <h1 className="text-4xl font-serif">Link issue</h1>
        <p className="text-gray-500">{message}</p>
        <Link to="/get-involved" className="underline text-sm">
          Request a new confirmation email
        </Link>
      </div>
    );
  }

  return (
    <div className="pb-32 px-6">
      <div className="max-w-7xl mx-auto pt-8 md:pt-16">
        <header className="max-w-2xl mb-12 space-y-4">
          <h1 className="text-5xl font-serif tracking-tight">
            {firstName ? `Hi ${firstName},` : 'Manage interests'}
          </h1>
          <p className="text-gray-500 font-light text-lg">
            Update the experiences you would consider joining. Saving uses your secure link once, then it
            expires.
          </p>
        </header>

        {status === 'saved' ? (
          <div className="max-w-xl space-y-6 border border-soft p-8 bg-brand-clay/30">
            <p className="text-2xl font-serif italic">{message}</p>
            <Link to="/explore" className="text-[10px] uppercase tracking-widest font-black editorial-link">
              Back to explore
            </Link>
          </div>
        ) : (
          <>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-10">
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
              className="bg-brand-charcoal text-white px-8 py-4 rounded-full text-[10px] uppercase tracking-widest font-black disabled:opacity-60"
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
