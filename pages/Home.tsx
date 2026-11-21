import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import PastExperienceCard from '../components/experiences/PastExperienceCard';
import IdeaCard from '../components/experiences/IdeaCard';
import InterestRegisterForm from '../components/experiences/InterestRegisterForm';
import { fetchIdeas, fetchPastExperiences } from '../lib/api';
import { FALLBACK_IDEAS, FALLBACK_PAST } from '../lib/fallbackContent';
import type { ExperienceIdea, PastExperience } from '../lib/types';

const Home: React.FC = () => {
  const [ideas, setIdeas] = useState<ExperienceIdea[]>([]);
  const [past, setPast] = useState<PastExperience[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [ideasData, pastData] = await Promise.all([fetchIdeas(), fetchPastExperiences()]);
        if (!cancelled) {
          setIdeas(ideasData.ideas.slice(0, 6));
          setPast(pastData.experiences);
        }
      } catch {
        if (!cancelled) {
          setIdeas(FALLBACK_IDEAS.slice(0, 6));
          setPast(FALLBACK_PAST);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const selectedIdeas = ideas.filter((idea) => selectedIds.includes(idea.id));

  return (
    <div className="pb-32 overflow-x-hidden">
      <section className="pt-12 md:pt-24 px-6 max-w-7xl mx-auto pb-20 md:pb-28">
        <div className="max-w-4xl">
          <div className="flex items-center space-x-3 mb-10">
            <span className="h-[1px] w-12 bg-gray-200" />
            <span className="text-[10px] uppercase tracking-widest font-black text-gray-400">
              Newcastle Digest Experiences
            </span>
          </div>
          <h1 className="text-6xl sm:text-7xl md:text-[110px] font-serif leading-[0.88] tracking-tightest mb-10 text-brand-charcoal">
            More reasons to <span className="serif-display text-gray-300">get out there.</span>
          </h1>
          <p className="text-xl md:text-2xl text-gray-500 max-w-2xl leading-relaxed font-light text-balance mb-12">
            We are bringing Newcastle together through dinners, activities, clubs and experiences worth
            leaving the house for. Help shape what comes next.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link
              to="/explore"
              className="bg-brand-charcoal text-white px-8 py-5 rounded-full text-xs uppercase tracking-widest font-bold hover:scale-105 transition-transform active:scale-95 flex items-center shadow-lg shadow-black/5"
            >
              Explore ideas
              <ArrowRight size={14} className="ml-3" />
            </Link>
            <Link
              to="/get-involved"
              className="border border-soft px-8 py-5 rounded-full text-xs uppercase tracking-widest font-bold hover:bg-brand-clay transition-colors"
            >
              Join the waitlist
            </Link>
          </div>
        </div>
      </section>

      <section className="py-20 md:py-28 px-6 bg-brand-clay/25">
        <div className="max-w-7xl mx-auto grid md:grid-cols-12 gap-12 md:gap-16 items-start">
          <div className="md:col-span-5 space-y-6">
            <span className="text-[10px] uppercase tracking-[0.25em] font-black text-gray-400 block">
              What we are building
            </span>
            <h2 className="text-4xl md:text-5xl font-serif tracking-tight leading-tight">
              Real-world community, hosted by a local media brand you already know.
            </h2>
          </div>
          <div className="md:col-span-7 space-y-6 text-gray-500 font-light text-lg leading-relaxed">
            <p>
              Newcastle Digest already reaches thousands of locals each week. Experiences is how we turn
              that into more reasons to meet in person — dinners, social sport, workshops, outdoor sessions
              and gatherings developed with people and places around Newcastle.
            </p>
            <p>
              Nothing here pretends to be a finished calendar. We have already run a few nights that worked.
              Now we want your input on what should come next.
            </p>
          </div>
        </div>
      </section>

      <section className="py-20 md:py-28 px-6 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-12">
          <div className="max-w-xl space-y-4">
            <span className="text-[10px] uppercase tracking-widest font-black text-gray-400 block">
              Already happened
            </span>
            <h2 className="text-4xl md:text-5xl font-serif tracking-tight">We have made a start.</h2>
          </div>
          <Link
            to="/past"
            className="text-[10px] uppercase tracking-widest font-black editorial-link w-fit"
          >
            See past experiences
          </Link>
        </div>
        <div className="space-y-6">
          {past.slice(0, 2).map((experience, index) => (
            <PastExperienceCard key={experience.id} experience={experience} featured={index === 0} />
          ))}
        </div>
      </section>

      <section className="py-20 md:py-28 px-6 bg-brand-paper border-y border-soft">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-2xl mb-12 space-y-4">
            <span className="text-[10px] uppercase tracking-widest font-black text-gray-400 block">
              Vote with your interest
            </span>
            <h2 className="text-4xl md:text-5xl font-serif tracking-tight">
              Which of these would you show up for?
            </h2>
            <p className="text-gray-500 font-light text-lg leading-relaxed">
              Tap a few ideas below, then register. Existing subscribers get a secure email link to update
              their choices — we do not overwrite anyone just because an email was typed in.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5 mb-10">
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
          <div className="flex flex-wrap gap-4 mb-12">
            <Link
              to="/explore"
              className="inline-flex items-center text-[10px] uppercase tracking-widest font-black editorial-link"
            >
              See all ideas
              <ArrowRight size={14} className="ml-2" />
            </Link>
          </div>
          <div className="max-w-3xl">
            <InterestRegisterForm selectedIdeas={selectedIdeas} />
          </div>
        </div>
      </section>

      <section className="py-20 md:py-28 px-6 max-w-7xl mx-auto grid md:grid-cols-2 gap-12 md:gap-20">
        <div className="space-y-6">
          <span className="text-[10px] uppercase tracking-widest font-black text-gray-400 block">
            Dinner Club
          </span>
          <h2 className="text-4xl font-serif tracking-tight">Our first recurring format.</h2>
          <p className="text-gray-500 font-light leading-relaxed">
            Dinner Club is already underway as its own experience — notify list, past night at Parry St
            Garage, and booking flow intact. Join that waitlist if dinners are your thing.
          </p>
          <Link
            to="/dinners"
            className="inline-flex items-center bg-brand-charcoal text-white px-7 py-4 rounded-full text-[10px] uppercase tracking-widest font-black"
          >
            Dinner Club
            <ArrowRight size={14} className="ml-2" />
          </Link>
        </div>
        <div className="space-y-6">
          <span className="text-[10px] uppercase tracking-widest font-black text-gray-400 block">
            Partner with us
          </span>
          <h2 className="text-4xl font-serif tracking-tight">Run something with Newcastle Digest.</h2>
          <p className="text-gray-500 font-light leading-relaxed">
            Hosts, instructors, venues, clubs and sponsors — if you already bring people together, we would
            like to hear from you.
          </p>
          <Link
            to="/partner"
            className="inline-flex items-center border border-brand-charcoal px-7 py-4 rounded-full text-[10px] uppercase tracking-widest font-black hover:bg-brand-charcoal hover:text-white transition-colors"
          >
            Partner with us
          </Link>
        </div>
      </section>

      <section className="px-6 pb-8">
        <div className="max-w-7xl mx-auto border-t border-soft pt-12 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <p className="text-gray-400 font-light max-w-xl">
            Want the broader local news brief too? The main Newcastle Digest newsletter is separate — and
            signing up here does not automatically add you there.
          </p>
          <a
            href="https://newcastledigest.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[10px] uppercase tracking-widest font-black editorial-link w-fit"
          >
            Visit Newcastle Digest
          </a>
        </div>
      </section>
    </div>
  );
};

export default Home;
