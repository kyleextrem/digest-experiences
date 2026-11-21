import React, { useEffect, useMemo, useRef, useState } from 'react';
import IdeaCard from '../components/experiences/IdeaCard';
import SelectionTray from '../components/experiences/SelectionTray';
import InterestRegisterForm from '../components/experiences/InterestRegisterForm';
import SuggestionForm from '../components/experiences/SuggestionForm';
import { fetchIdeas } from '../lib/api';
import { FALLBACK_IDEAS } from '../lib/fallbackContent';
import type { ExperienceIdea } from '../lib/types';

const Explore: React.FC = () => {
  const [ideas, setIdeas] = useState<ExperienceIdea[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [usingFallback, setUsingFallback] = useState(false);
  const registerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await fetchIdeas();
        if (!cancelled) {
          setIdeas(data.ideas);
          setUsingFallback(false);
        }
      } catch {
        if (!cancelled) {
          setIdeas(FALLBACK_IDEAS);
          setUsingFallback(true);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const selectedIdeas = useMemo(
    () => ideas.filter((idea) => selectedIds.includes(idea.id)),
    [ideas, selectedIds]
  );

  const toggleIdea = (id: string) => {
    setSelectedIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    );
  };

  const scrollToRegister = () => {
    registerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="pb-40 px-6">
      <div className="max-w-7xl mx-auto">
        <header className="pt-8 md:pt-16 mb-16 md:mb-24 max-w-3xl">
          <div className="flex items-center space-x-3 mb-8">
            <span className="h-[1px] w-12 bg-gray-200" />
            <span className="text-[10px] uppercase tracking-widest font-black text-gray-400">Explore</span>
          </div>
          <h1 className="text-5xl sm:text-6xl md:text-7xl font-serif tracking-tightest leading-[0.9] text-brand-charcoal mb-8">
            What would you <span className="serif-display text-gray-300">actually join?</span>
          </h1>
          <p className="text-xl text-gray-500 font-light leading-relaxed text-balance">
            These are ideas we are exploring — not a locked-in calendar. Select the ones you would
            genuinely consider, then register your interest. The more interest an idea gathers, the more
            likely we are to make it real.
          </p>
        </header>

        {loading ? (
          <p className="text-gray-400 font-light">Loading ideas…</p>
        ) : (
          <>
            {usingFallback ? (
              <p className="mb-8 text-sm text-amber-800 bg-amber-50 border border-amber-100 px-4 py-3">
                Showing preview ideas. Connect Supabase and apply the migration to enable live voting.
              </p>
            ) : null}

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 mb-24">
              {ideas.map((idea) => (
                <IdeaCard
                  key={idea.id}
                  idea={idea}
                  selected={selectedIds.includes(idea.id)}
                  onToggle={toggleIdea}
                />
              ))}
            </div>

            <div ref={registerRef} className="max-w-3xl mb-24 scroll-mt-32">
              <InterestRegisterForm
                selectedIdeas={selectedIdeas}
                onClearSelection={() => setSelectedIds([])}
              />
            </div>

            <div className="max-w-3xl">
              <SuggestionForm />
            </div>
          </>
        )}
      </div>

      <SelectionTray
        selectedIdeas={selectedIdeas}
        onRemove={toggleIdea}
        onContinue={scrollToRegister}
      />
    </div>
  );
};

export default Explore;
