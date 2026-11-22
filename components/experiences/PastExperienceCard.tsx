import React from 'react';
import { Link } from 'react-router-dom';
import type { PastExperience } from '../../lib/types';
import { formatExperienceDate } from '../../lib/status';
import { pastEditorialTone, pastPanelClasses } from '../../lib/categoryVisuals';

interface PastExperienceCardProps {
  experience: PastExperience;
  featured?: boolean;
}

const PastExperienceCard: React.FC<PastExperienceCardProps> = ({ experience, featured = false }) => {
  const hasPhoto = Boolean(experience.image_url);
  const tone = pastEditorialTone(experience.slug);

  return (
    <Link
      to={`/past/${experience.slug}`}
      className={`group overflow-hidden border border-brand-line bg-white transition-colors hover:border-brand-night/35 focus-ring block ${
        featured ? 'md:grid md:grid-cols-2' : 'flex flex-col'
      }`}
    >
      <div className={`relative ${featured ? 'min-h-[280px] md:min-h-[340px]' : 'aspect-[16/10]'}`}>
        {hasPhoto ? (
          <img
            src={experience.image_url || ''}
            alt={`${experience.title} at ${experience.venue}`}
            className={`absolute inset-0 w-full h-full object-cover ${
              experience.slug === 'beachside-pilates' ? 'object-[center_35%]' : 'object-center'
            }`}
            loading="lazy"
          />
        ) : (
          <div className={`absolute inset-0 flex flex-col justify-end p-6 md:p-8 ${pastPanelClasses(tone)}`}>
            <p className="font-display text-3xl md:text-4xl leading-tight">{experience.title}</p>
            <p className="mt-3 text-sm opacity-80">{experience.venue}</p>
          </div>
        )}
      </div>

      <div className="p-6 md:p-9 flex flex-col justify-center space-y-4">
        <div className="space-y-2">
          <p className="text-sm text-brand-tide">{formatExperienceDate(experience.occurred_on)}</p>
          {hasPhoto ? (
            <>
              <h3 className="font-display text-3xl md:text-4xl text-brand-night tracking-tight leading-tight group-hover:text-brand-tide transition-colors">
                {experience.title}
              </h3>
              <p className="text-sm text-brand-mute">{experience.venue}</p>
            </>
          ) : (
            <h3 className="font-display text-2xl text-brand-night tracking-tight group-hover:text-brand-tide transition-colors md:hidden">
              {experience.title}
            </h3>
          )}
        </div>
        <p className="text-brand-mute leading-relaxed">{experience.summary}</p>
        {experience.attendee_note ? (
          <p className="text-sm text-brand-mute">{experience.attendee_note}</p>
        ) : null}
        {experience.ticket_note ? (
          <p className="text-sm text-brand-mute">{experience.ticket_note}</p>
        ) : null}
        <p className="text-sm font-semibold text-brand-night group-hover:text-brand-tide transition-colors">
          Read the recap
        </p>
      </div>
    </Link>
  );
};

export default PastExperienceCard;
