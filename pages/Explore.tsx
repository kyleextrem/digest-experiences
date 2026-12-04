import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import IdeaCard from '../components/experiences/IdeaCard';
import SelectionTray from '../components/experiences/SelectionTray';
import InterestRegisterForm from '../components/experiences/InterestRegisterForm';
import SuggestionForm from '../components/experiences/SuggestionForm';
import { fetchConfirmedExperiences, fetchIdeas } from '../lib/api';
import { FALLBACK_IDEAS } from '../lib/fallbackContent';
import { canShowBookingCta, formatSydneyDateTime } from '../lib/experienceStatus';
import type { ConfirmedExperience, ExperienceIdea } from '../lib/types';

const Explore: React.FC = () => {
  const [ideas, setIdeas] = useState<ExperienceIdea[]>([]);
  const [upcoming, setUpcoming] = useState<ConfirmedExperience[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [usingFallback, setUsingFallback] = useState(false);
  const registerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [data, confirmed] = await Promise.all([
          fetchIdeas(),
          fetchConfirmedExperiences('upcoming').catch(() => ({ experiences: [] as ConfirmedExperience[] })),
        ]);
        if (!cancelled) {
          setIdeas(data.ideas);
          setUpcoming(confirmed.experiences);
          setUsingFallback(false);
        }
      } catch {
        if (!cancelled) {
          setIdeas(FALLBACK_IDEAS);
          setUpcoming([]);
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

  const categories = useMemo(() => {
    const map = new Map<string, string>();
    ideas.forEach((idea) => {
      if (idea.category?.slug && idea.category.name) {
        map.set(idea.category.slug, idea.category.name);
      }
    });
    return Array.from(map.entries()).map(([slug, name]) => ({ slug, name }));
  }, [ideas]);

  const filteredIdeas = useMemo(() => {
    if (activeCategory === 'all') return ideas;
    return ideas.filter((idea) => idea.category?.slug === activeCategory);
  }, [ideas, activeCategory]);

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
    <div className="pb-40">
      <section className="px-5 sm:px-6 pt-4 md:pt-8 pb-10 md:pb-14 border-b border-brand-line">
        <div className="max-w-3xl">
          <p className="section-kicker mb-4">Explore</p>
          <h1 className="font-display text-5xl md:text-6xl text-brand-night tracking-tight leading-[1.02] mb-5">
            What would you love to experience in Newcastle?
          </h1>
          <p className="text-lg text-brand-mute leading-relaxed max-w-2xl">
            These are ideas we are considering — coffee, creative workshops, cooking and more. Register
            interest (this is not a ticket). When a real dated session is confirmed later, the waitlist stays
            open for future ones.
          </p>
        </div>
      </section>

      <div className="px-5 sm:px-6 max-w-7xl mx-auto pt-10">
        {loading ? (
          <p className="text-brand-mute py-12">Loading ideas…</p>
        ) : (
          <>
            {usingFallback ? (
              <p className="mb-8 text-sm text-brand-mute border border-brand-line px-4 py-3">
                Showing preview ideas for now.
              </p>
            ) : null}

            <div className="flex flex-wrap gap-2 mb-10">
              <button
                type="button"
                onClick={() => setActiveCategory('all')}
                className={`px-3.5 py-2 text-sm font-semibold border focus-ring ${
                  activeCategory === 'all'
                    ? 'bg-brand-night text-white border-brand-night'
                    : 'bg-transparent border-brand-line text-brand-mute hover:border-brand-night hover:text-brand-night'
                }`}
              >
                All
              </button>
              {categories.map((category) => (
                <button
                  key={category.slug}
                  type="button"
                  onClick={() => setActiveCategory(category.slug)}
                  className={`px-3.5 py-2 text-sm font-semibold border focus-ring ${
                    activeCategory === category.slug
                      ? 'bg-brand-tide text-white border-brand-tide'
                      : 'bg-transparent border-brand-line text-brand-mute hover:border-brand-night hover:text-brand-night'
                  }`}
                >
                  {category.name}
                </button>
              ))}
            </div>

            <div className="grid sm:grid-cols-2 gap-4 md:gap-5 mb-16">
              {filteredIdeas.map((idea, index) => {
                const related = upcoming.filter((experience) => experience.idea_id === idea.id);
                return (
                  <div key={idea.id} className="space-y-3">
                    <IdeaCard
                      idea={idea}
                      selected={selectedIds.includes(idea.id)}
                      onToggle={toggleIdea}
                      featured={activeCategory === 'all' && index === 0}
                    />
                    {related.map((experience) => (
                      <div
                        key={experience.id}
                        className="border border-brand-tide/30 bg-brand-mist/40 px-4 py-3 text-sm flex flex-wrap items-center justify-between gap-3"
                      >
                        <div>
                          <p className="font-semibold text-brand-night">
                            {canShowBookingCta(experience.status) ? 'Bookable now' : 'Related session'}
                            : {experience.title}
                          </p>
                          <p className="text-brand-mute">
                            {formatSydneyDateTime(experience.starts_at, {
                              day: 'numeric',
                              month: 'long',
                            }) || 'Date TBC'}
                          </p>
                        </div>
                        <Link
                          to={`/experiences/${experience.slug}`}
                          className="text-brand-tide font-semibold editorial-link"
                        >
                          View session
                        </Link>
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>

            {filteredIdeas.length === 0 ? (
              <p className="text-brand-mute mb-16">Nothing in this category yet.</p>
            ) : null}

            <div ref={registerRef} className="max-w-2xl mb-14 scroll-mt-28">
              <InterestRegisterForm
                selectedIdeas={selectedIdeas}
                onClearSelection={() => setSelectedIds([])}
              />
            </div>

            <div className="max-w-2xl mb-8">
              <SuggestionForm />
            </div>
          </>
        )}
      </div>

      <SelectionTray selectedIdeas={selectedIdeas} onRemove={toggleIdea} onContinue={scrollToRegister} />
    </div>
  );
};

export default Explore;
