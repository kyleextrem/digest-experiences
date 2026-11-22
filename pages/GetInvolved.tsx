import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import InterestRegisterForm from '../components/experiences/InterestRegisterForm';
import IdeaCard from '../components/experiences/IdeaCard';
import SelectionTray from '../components/experiences/SelectionTray';
import { fetchIdeas } from '../lib/api';
import { FALLBACK_IDEAS } from '../lib/fallbackContent';
import type { ExperienceIdea } from '../lib/types';

const GetInvolved: React.FC = () => {
  const [ideas, setIdeas] = useState<ExperienceIdea[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await fetchIdeas();
        if (!cancelled) setIdeas(data.ideas);
      } catch {
        if (!cancelled) setIdeas(FALLBACK_IDEAS);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const selectedIdeas = ideas.filter((idea) => selectedIds.includes(idea.id));

  const toggleIdea = (id: string) => {
    setSelectedIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    );
  };

  return (
    <div className="pb-40">
      <section className="px-5 sm:px-6 pt-4 md:pt-8 pb-10 border-b border-brand-line">
        <div className="max-w-3xl">
          <p className="section-kicker mb-4">Waitlist</p>
          <h1 className="font-display text-5xl md:text-6xl text-brand-night tracking-tight leading-[1.02] mb-5">
            Join the list.
          </h1>
          <p className="text-lg text-brand-mute leading-relaxed">
            Get a note when the next dinner, club or activity is locked in. Optionally pick a few ideas so we
            know what to prioritise.
          </p>
        </div>
      </section>

      <div className="px-5 sm:px-6 max-w-7xl mx-auto pt-10 grid lg:grid-cols-12 gap-10 lg:gap-12">
        <div className="lg:col-span-7 space-y-4">
          <p className="text-sm text-brand-mute mb-1">Optional — what would you turn up for?</p>
          <div className="grid sm:grid-cols-2 gap-4">
            {ideas.map((idea) => (
              <IdeaCard
                key={idea.id}
                idea={idea}
                selected={selectedIds.includes(idea.id)}
                onToggle={toggleIdea}
                compact
              />
            ))}
          </div>
          <p className="text-sm text-brand-mute pt-2">
            Looking for Dinner Club only?{' '}
            <Link to="/dinners" className="text-brand-tide font-semibold underline">
              Join the Dinner Club notify list
            </Link>
            .
          </p>
        </div>
        <div id="register" className="lg:col-span-5 scroll-mt-28">
          <InterestRegisterForm
            selectedIdeas={selectedIdeas}
            onClearSelection={() => setSelectedIds([])}
            title="Your details"
            subtitle="We will email a confirmation link before you are on the list."
          />
        </div>
      </div>

      <SelectionTray
        selectedIdeas={selectedIdeas}
        onRemove={toggleIdea}
        onContinue={() =>
          document.getElementById('register')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
      />
    </div>
  );
};

export default GetInvolved;
