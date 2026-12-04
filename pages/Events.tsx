import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import ConfirmedExperienceCard from '../components/experiences/ConfirmedExperienceCard';
import DocumentMeta from '../components/DocumentMeta';
import { fetchConfirmedExperiences } from '../lib/api';
import type { ConfirmedExperience } from '../lib/types';

/** Upcoming confirmed experiences — only real published sessions. */
const Events: React.FC = () => {
  const [experiences, setExperiences] = useState<ConfirmedExperience[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await fetchConfirmedExperiences('upcoming');
        if (!cancelled) setExperiences(data.experiences);
      } catch {
        if (!cancelled) setExperiences([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="pb-28">
      <DocumentMeta
        title="Upcoming experiences | Newcastle Digest Experiences"
        description="Confirmed Newcastle Digest Experiences you can book — when a dated session is ready."
        canonicalPath="/events"
      />

      <section className="px-5 sm:px-6 pt-4 md:pt-8 pb-10 md:pb-14 border-b border-brand-line">
        <div className="max-w-3xl space-y-4">
          <p className="section-kicker">Upcoming</p>
          <h1 className="font-display text-5xl md:text-6xl text-brand-night tracking-tight leading-[1.02]">
            Confirmed experiences
          </h1>
          <p className="text-lg text-brand-mute leading-relaxed">
            Dated sessions with tickets appear here once they are locked in. Until then, explore ideas and
            register interest.
          </p>
        </div>
      </section>

      <section className="px-5 sm:px-6 py-12 md:py-16">
        <div className="max-w-7xl mx-auto space-y-8">
          {loading ? <p className="text-brand-mute">Loading…</p> : null}

          {!loading && experiences.length === 0 ? (
            <div className="max-w-xl space-y-5">
              <h2 className="font-display text-3xl text-brand-night tracking-tight">
                Nothing dated just yet.
              </h2>
              <p className="text-brand-mute leading-relaxed">
                We are gathering interest on ideas first. Tell us what you would turn up for — when a real
                session is confirmed, it will show up here.
              </p>
              <Link to="/explore" className="btn-primary w-fit">
                Explore ideas
                <ArrowRight size={14} />
              </Link>
            </div>
          ) : null}

          {experiences.map((experience, index) => (
            <ConfirmedExperienceCard
              key={experience.id}
              experience={experience}
              featured={index === 0}
            />
          ))}
        </div>
      </section>
    </div>
  );
};

export default Events;
