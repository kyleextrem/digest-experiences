import React from 'react';
import type { PastExperience } from '../../lib/types';
import { formatExperienceDate } from '../../lib/status';

interface PastExperienceCardProps {
  experience: PastExperience;
  featured?: boolean;
}

const PastExperienceCard: React.FC<PastExperienceCardProps> = ({ experience, featured = false }) => {
  return (
    <article
      className={`overflow-hidden border border-soft bg-brand-paper ${
        featured ? 'md:grid md:grid-cols-2' : 'flex flex-col'
      }`}
    >
      <div className={`relative bg-brand-clay ${featured ? 'min-h-[280px]' : 'aspect-[16/10]'}`}>
        {experience.image_url ? (
          <img
            src={experience.image_url}
            alt={experience.title}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="absolute inset-0 flex items-end p-6 md:p-8 bg-gradient-to-br from-brand-clay to-brand-accent">
            <p className="font-serif italic text-2xl text-brand-charcoal/40">{experience.venue}</p>
          </div>
        )}
      </div>
      <div className="p-6 md:p-10 space-y-4 flex flex-col justify-center">
        <div className="space-y-2">
          <p className="text-[10px] uppercase tracking-widest font-black text-gray-400">
            {formatExperienceDate(experience.occurred_on)}
          </p>
          <h3 className="text-3xl md:text-4xl font-serif tracking-tight">{experience.title}</h3>
          <p className="text-sm text-gray-400 font-medium">{experience.venue}</p>
        </div>
        <p className="text-gray-500 font-light leading-relaxed">{experience.summary}</p>
        <div className="flex flex-wrap gap-3 pt-2">
          {experience.attendee_note ? (
            <span className="text-[10px] uppercase tracking-widest font-bold text-gray-500 border border-soft px-3 py-1.5">
              {experience.attendee_note}
            </span>
          ) : null}
          {experience.ticket_note ? (
            <span className="text-[10px] uppercase tracking-widest font-bold text-gray-500 border border-soft px-3 py-1.5">
              {experience.ticket_note}
            </span>
          ) : null}
        </div>
      </div>
    </article>
  );
};

export default PastExperienceCard;
