import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PastExperienceCard from '../components/experiences/PastExperienceCard';
import SuggestionForm from '../components/experiences/SuggestionForm';
import DocumentMeta from '../components/DocumentMeta';
import { fetchPastExperiences } from '../lib/api';
import { mergePastExperiences } from '../lib/pastRecaps';
import type { PastExperience } from '../lib/types';

const Past: React.FC = () => {
  const [experiences, setExperiences] = useState<PastExperience[]>(() => mergePastExperiences([]));

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await fetchPastExperiences();
        if (!cancelled) setExperiences(mergePastExperiences(data.experiences));
      } catch {
        if (!cancelled) setExperiences(mergePastExperiences([]));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="pb-28">
      <DocumentMeta
        title="Past experiences | Newcastle Digest Experiences"
        description="Dinner Club, trivia and Pilates — short recaps of nights Newcastle Digest has already put on."
        canonicalPath="/past"
        type="website"
      />

      <section className="px-5 sm:px-6 pt-4 md:pt-8 pb-12 border-b border-brand-line">
        <div className="max-w-3xl">
          <p className="section-kicker mb-4">Past</p>
          <h1 className="font-display text-5xl md:text-6xl text-brand-night tracking-tight leading-[1.02] mb-5">
            Already happened.
          </h1>
          <p className="text-lg text-brand-mute leading-relaxed max-w-2xl">
            Dinner Club at Parry St Garage, trivia at Modus Merewether, Pilates at Dixon Park. Here's what
            we've put on so far — click through for the full recap.
          </p>
        </div>
      </section>

      <div className="px-5 sm:px-6 max-w-7xl mx-auto pt-10 md:pt-14 space-y-6 md:space-y-8">
        {experiences.map((experience, index) => (
          <PastExperienceCard key={experience.id || experience.slug} experience={experience} featured={index === 0} />
        ))}
      </div>

      <div className="px-5 sm:px-6 max-w-7xl mx-auto mt-16 md:mt-20 space-y-10">
        <div className="border border-brand-line bg-brand-mist/50 p-8 md:p-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-2 max-w-lg">
            <h2 className="font-display text-3xl text-brand-night tracking-tight">What should we do next?</h2>
            <p className="text-brand-mute">Pick the ideas you would turn up for.</p>
          </div>
          <Link to="/explore" className="btn-primary w-fit">
            See the ideas
          </Link>
        </div>

        <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-5 space-y-4">
            <p className="section-kicker">Suggestions</p>
            <h2 className="font-display text-3xl md:text-4xl text-brand-night tracking-tight">
              Missing something?
            </h2>
            <p className="text-brand-mute leading-relaxed">
              If you have an idea for a night we have not tried yet, send it through.
            </p>
          </div>
          <div className="lg:col-span-7">
            <SuggestionForm />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Past;
