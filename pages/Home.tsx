import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import PastExperienceCard from '../components/experiences/PastExperienceCard';
import ConfirmedExperienceCard from '../components/experiences/ConfirmedExperienceCard';
import IdeaCard from '../components/experiences/IdeaCard';
import InterestRegisterForm from '../components/experiences/InterestRegisterForm';
import SelectionTray from '../components/experiences/SelectionTray';
import SuggestionForm from '../components/experiences/SuggestionForm';
import { fetchConfirmedExperiences, fetchIdeas, fetchPastExperiences } from '../lib/api';
import { FALLBACK_IDEAS } from '../lib/fallbackContent';
import { mergePastExperiences } from '../lib/pastRecaps';
import type { ConfirmedExperience, ExperienceIdea, PastExperience } from '../lib/types';

const Home: React.FC = () => {
  const [ideas, setIdeas] = useState<ExperienceIdea[]>([]);
  const [upcoming, setUpcoming] = useState<ConfirmedExperience[]>([]);
  const [past, setPast] = useState<PastExperience[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const voteRef = useRef<HTMLDivElement>(null);
  const registerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [ideasData, pastData, upcomingData] = await Promise.all([
          fetchIdeas(),
          fetchPastExperiences(),
          fetchConfirmedExperiences('upcoming').catch(() => ({ experiences: [] as ConfirmedExperience[] })),
        ]);
        if (!cancelled) {
          setIdeas(ideasData.ideas);
          setPast(mergePastExperiences(pastData.experiences));
          setUpcoming(upcomingData.experiences);
        }
      } catch {
        if (!cancelled) {
          setIdeas(FALLBACK_IDEAS);
          setPast(mergePastExperiences([]));
          setUpcoming([]);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const selectedIdeas = ideas.filter((idea) => selectedIds.includes(idea.id));
  const voteIdeas = ideas.slice(0, 6);

  const toggleIdea = (id: string) => {
    setSelectedIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    );
  };

  return (
    <div className="overflow-x-hidden pb-28">
      <section className="relative min-h-[88svh] md:min-h-[92svh] flex items-end overflow-hidden">
        <img
          src="/social-group.jpg"
          alt="Locals at a Newcastle Digest experience"
          className="absolute inset-0 w-full h-full object-cover object-[center_78%]"
        />
        <div className="absolute inset-0 hero-scrim" />
        <div className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-6 pt-28 pb-14 md:pb-16">
          <p className="text-sm font-semibold tracking-wide text-brand-sand mb-4">
            Newcastle Digest Experiences
          </p>
          <h1 className="font-display text-5xl sm:text-6xl md:text-7xl text-white tracking-tight leading-[1.02] max-w-3xl text-balance">
            More reasons to get out there.
          </h1>
          <p className="mt-5 text-lg md:text-xl text-white/85 max-w-lg leading-relaxed">
            Dinners, clubs and activities around Newcastle. Tell us what you'd turn up for.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              className="btn-on-dark"
              onClick={() => voteRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
            >
              See the ideas
              <ArrowRight size={14} />
            </button>
            <Link to="/get-involved" className="btn-ghost-on-dark">
              Join the waitlist
            </Link>
          </div>
        </div>
      </section>

      <section className="px-5 sm:px-6 py-16 md:py-24 border-b border-brand-line">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-10 lg:gap-16">
          <div className="lg:col-span-5">
            <h2 className="font-display text-4xl md:text-5xl text-brand-night tracking-tight leading-[1.08]">
              We have already started.
            </h2>
          </div>
          <div className="lg:col-span-7 space-y-5 text-lg text-brand-mute leading-relaxed">
            <p>
              Newcastle Digest has hosted Dinner Club at Parry St Garage, trivia at Modus Merewether, and
              beachside Pilates at Dixon Park. Experiences is how we keep that going — and figure out what
              comes next.
            </p>
            <p>
              Some ideas will stick. Some won't. Your interest helps us decide where to put the energy.
            </p>
          </div>
        </div>
      </section>

      {upcoming.length > 0 ? (
        <section className="px-5 sm:px-6 py-16 md:py-24 border-b border-brand-line">
          <div className="max-w-7xl mx-auto space-y-10">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
              <div className="max-w-2xl space-y-4">
                <p className="section-kicker">Upcoming</p>
                <h2 className="font-display text-4xl md:text-5xl text-brand-night tracking-tight">
                  Confirmed experiences
                </h2>
                <p className="text-lg text-brand-mute leading-relaxed">
                  Dated sessions with tickets — separate from registering interest on Explore.
                </p>
              </div>
              <Link to="/events" className="btn-secondary w-fit">
                All upcoming
                <ArrowRight size={14} />
              </Link>
            </div>
            <div className="space-y-6">
              {upcoming.slice(0, 3).map((experience, index) => (
                <ConfirmedExperienceCard
                  key={experience.id}
                  experience={experience}
                  featured={index === 0}
                />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section ref={voteRef} className="scroll-mt-28 px-5 sm:px-6 py-16 md:py-24">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-2xl mb-10 space-y-4">
            <p className="section-kicker">Explore</p>
            <h2 className="font-display text-4xl md:text-5xl text-brand-night tracking-tight">
              What should we do next?
            </h2>
            <p className="text-lg text-brand-mute leading-relaxed">
              Ideas still gathering interest — not ticket bookings. Tell us which ones you'd turn up for.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 gap-4 md:gap-5">
            {voteIdeas.map((idea, index) => (
              <IdeaCard
                key={idea.id}
                idea={idea}
                selected={selectedIds.includes(idea.id)}
                onToggle={toggleIdea}
                featured={index === 0}
              />
            ))}
          </div>
          <div className="mt-8">
            <Link to="/explore" className="btn-secondary">
              See all ideas
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      <section className="px-5 sm:px-6 py-16 md:py-20 bg-brand-night text-white">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10">
            <div className="max-w-xl space-y-3">
              <p className="text-sm text-brand-sand">Already happened</p>
              <h2 className="font-display text-4xl md:text-5xl tracking-tight">
                Three nights that made it off the page.
              </h2>
            </div>
            <Link to="/past" className="btn-ghost-on-dark w-fit">
              Past experiences
            </Link>
          </div>
          <div className="space-y-5">
            {past.slice(0, 3).map((experience, index) => (
              <PastExperienceCard key={experience.id} experience={experience} featured={index === 0} />
            ))}
          </div>
        </div>
      </section>

      <section ref={registerRef} className="scroll-mt-28 px-5 sm:px-6 py-16 md:py-24">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-5 space-y-4">
            <p className="section-kicker">Waitlist</p>
            <h2 className="font-display text-4xl md:text-5xl text-brand-night tracking-tight">
              Stay in the loop.
            </h2>
            <p className="text-lg text-brand-mute leading-relaxed">
              Get a note when we lock in the next dinner, club or activity. Prefer Dinner Club only? That list
              is separate.
            </p>
            <Link to="/dinners" className="inline-flex text-brand-tide font-semibold editorial-link">
              Dinner Club notify list
            </Link>
          </div>
          <div className="lg:col-span-7">
            <InterestRegisterForm
              selectedIdeas={selectedIdeas}
              onClearSelection={() => setSelectedIds([])}
            />
          </div>
        </div>
      </section>

      <section className="px-5 sm:px-6 pb-16 md:pb-20">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-5 space-y-4">
            <p className="section-kicker">Suggestions</p>
            <h2 className="font-display text-4xl md:text-5xl text-brand-night tracking-tight">
              Something we should try?
            </h2>
            <p className="text-lg text-brand-mute leading-relaxed">
              If it is not on the list yet, send it through. Local, doable ideas work best.
            </p>
          </div>
          <div className="lg:col-span-7">
            <SuggestionForm
              title="Pitch an idea"
              subtitle="A night, a club, a one-off — whatever you would actually show up for."
            />
          </div>
        </div>
      </section>

      <section className="px-5 sm:px-6 pb-16">
        <div className="max-w-7xl mx-auto border border-brand-line bg-brand-mist/50 p-8 md:p-12 grid md:grid-cols-2 gap-8 items-center">
          <div className="space-y-4">
            <p className="section-kicker">Partner</p>
            <h2 className="font-display text-3xl md:text-4xl text-brand-night tracking-tight">
              Let's create something together.
            </h2>
            <p className="text-brand-mute leading-relaxed">
              Are you a Newcastle business with an experience worth sharing?
            </p>
          </div>
          <div className="md:justify-self-end">
            <Link to="/partner" className="btn-primary">
              Partner with us
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      <SelectionTray
        selectedIdeas={selectedIdeas}
        onRemove={toggleIdea}
        onContinue={() => registerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
      />
    </div>
  );
};

export default Home;
