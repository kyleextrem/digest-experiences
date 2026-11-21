import React, { useEffect, useState } from 'react';
import PastExperienceCard from '../components/experiences/PastExperienceCard';
import { fetchPastExperiences } from '../lib/api';
import { FALLBACK_PAST } from '../lib/fallbackContent';
import type { PastExperience } from '../lib/types';

const Past: React.FC = () => {
  const [experiences, setExperiences] = useState<PastExperience[]>([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await fetchPastExperiences();
        if (!cancelled) setExperiences(data.experiences);
      } catch {
        if (!cancelled) setExperiences(FALLBACK_PAST);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const sorted = [...experiences].sort(
    (a, b) => new Date(b.occurred_on).getTime() - new Date(a.occurred_on).getTime()
  );

  return (
    <div className="pb-32 px-6">
      <div className="max-w-7xl mx-auto">
        <header className="pt-8 md:pt-16 mb-16 max-w-3xl">
          <div className="flex items-center space-x-3 mb-8">
            <span className="h-[1px] w-12 bg-gray-200" />
            <span className="text-[10px] uppercase tracking-widest font-black text-gray-400">Archive</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-serif tracking-tightest leading-[0.9] mb-8">
            Past <span className="serif-display text-gray-300">experiences</span>
          </h1>
          <p className="text-xl text-gray-500 font-light leading-relaxed">
            A growing record of Newcastle Digest nights and sessions that already happened — proof we are
            doing this in real life, not just talking about it.
          </p>
        </header>

        <div className="space-y-8">
          {sorted.map((experience, index) => (
            <PastExperienceCard key={experience.id} experience={experience} featured={index === 0} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Past;
