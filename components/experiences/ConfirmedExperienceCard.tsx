import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { ConfirmedExperience } from '../../lib/types';
import {
  bookingStatusLabel,
  formatSydneyDateTime,
  formatTicketPrice,
  normalizeBookingStatus,
} from '../../lib/experienceStatus';

interface Props {
  experience: ConfirmedExperience;
  featured?: boolean;
}

const ConfirmedExperienceCard: React.FC<Props> = ({ experience, featured = false }) => {
  const status = normalizeBookingStatus(experience.status);
  const dateLabel = formatSydneyDateTime(experience.starts_at, {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
  });
  const price = formatTicketPrice(experience.ticket_price_cents, experience.currency);
  const image = experience.hero_image_url || '/social-group.jpg';

  return (
    <article
      className={`group border border-brand-line bg-white overflow-hidden ${
        featured ? 'md:grid md:grid-cols-2' : ''
      }`}
    >
      <Link to={`/experiences/${experience.slug}`} className="block image-frame aspect-[4/3] md:aspect-auto md:min-h-[240px]">
        <img
          src={image}
          alt=""
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
        />
      </Link>
      <div className="p-6 md:p-8 flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-3 text-xs font-bold uppercase tracking-wide text-brand-mute">
          <span>{bookingStatusLabel(experience.status)}</span>
          {experience.experience_type ? <span>· {experience.experience_type}</span> : null}
        </div>
        <div className="space-y-2">
          <h3 className="font-display text-2xl md:text-3xl text-brand-night tracking-tight leading-tight">
            <Link to={`/experiences/${experience.slug}`} className="hover:text-brand-tide">
              {experience.title}
            </Link>
          </h3>
          {experience.partner?.display_name ? (
            <p className="text-sm text-brand-mute">
              Newcastle Digest Experiences × {experience.partner.display_name}
            </p>
          ) : null}
          <p className="text-brand-mute leading-relaxed">{experience.summary}</p>
        </div>
        <div className="mt-auto flex flex-wrap gap-x-5 gap-y-2 text-sm text-brand-ink">
          {dateLabel ? <span>{dateLabel}</span> : null}
          {experience.venue ? <span>{experience.venue}</span> : null}
          {price ? <span>{price}</span> : null}
        </div>
        <Link
          to={`/experiences/${experience.slug}`}
          className={status === 'bookable' ? 'btn-primary w-fit' : 'btn-secondary w-fit'}
        >
          {status === 'bookable' ? 'View & book' : 'View details'}
          <ArrowRight size={14} />
        </Link>
      </div>
    </article>
  );
};

export default ConfirmedExperienceCard;
