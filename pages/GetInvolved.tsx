import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import InterestRegisterForm from '../components/experiences/InterestRegisterForm';
import IdeaCard from '../components/experiences/IdeaCard';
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

  return (
    <div className="pb-32 px-6">
      <div className="max-w-7xl mx-auto">
        <header className="pt-8 md:pt-16 mb-16 max-w-3xl">
          <div className="flex items-center space-x-3 mb-8">
            <span className="h-[1px] w-12 bg-gray-200" />
            <span className="text-[10px] uppercase tracking-widest font-black text-gray-400">Get involved</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-serif tracking-tightest leading-[0.9] mb-8">
            Join the <span className="serif-display text-gray-300">Experiences</span> list
          </h1>
          <p className="text-xl text-gray-500 font-light leading-relaxed">
            Get updates when we announce dinners, clubs and activities. Optionally pick the ideas you care
            about so we know what to prioritise. Confirmation happens by email — we never silently overwrite
            an existing signup.
          </p>
        </header>

        <div className="grid lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-[10px] uppercase tracking-widest font-black text-gray-400 mb-2">
              Optional interests
            </p>
            <div className="grid sm:grid-cols-2 gap-4">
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
            <p className="text-sm text-gray-400 pt-4">
              Looking for Dinner Club specifically?{' '}
              <Link to="/dinners" className="underline">
                Join the Dinner Club notify list
              </Link>
              .
            </p>
          </div>
          <div className="lg:col-span-5">
            <InterestRegisterForm
              selectedIdeas={selectedIdeas}
              title="Stay in the loop"
              subtitle="First name, email, and a confirmation link. That is it."
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default GetInvolved;
