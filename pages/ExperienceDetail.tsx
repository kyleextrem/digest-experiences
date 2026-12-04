import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, ExternalLink } from 'lucide-react';
import DocumentMeta from '../components/DocumentMeta';
import { fetchConfirmedExperience } from '../lib/api';
import { trackEvent } from '../lib/analytics';
import {
  bookingStatusLabel,
  canShowBookingCta,
  formatSydneyDateTime,
  formatTicketPrice,
  normalizeBookingStatus,
} from '../lib/experienceStatus';
import type { ConfirmedExperience } from '../lib/types';

const ExperienceDetail: React.FC = () => {
  const { slug = '' } = useParams();
  const [experience, setExperience] = useState<ConfirmedExperience | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError('');
      try {
        const data = await fetchConfirmedExperience(slug);
        if (!cancelled) setExperience(data.experience);
      } catch {
        if (!cancelled) {
          setExperience(null);
          setError('This experience is not available.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  useEffect(() => {
    if (!experience) return;
    trackEvent('experience_view', {
      experienceId: experience.id,
      experienceType: experience.experience_type || undefined,
      partnerId: experience.partner?.id,
      bookingProvider: experience.booking_provider,
    });
  }, [experience]);

  const status = experience ? normalizeBookingStatus(experience.status) : null;
  const dateLabel = formatSydneyDateTime(experience?.starts_at);
  const endLabel = formatSydneyDateTime(experience?.ends_at, {
    hour: 'numeric',
    minute: '2-digit',
  });
  const price = formatTicketPrice(experience?.ticket_price_cents, experience?.currency);

  const jsonLd = useMemo(() => {
    if (!experience || !experience.starts_at) return null;
    if (!['coming_soon', 'bookable', 'sold_out'].includes(normalizeBookingStatus(experience.status))) {
      return null;
    }
    return {
      '@context': 'https://schema.org',
      '@type': 'Event',
      name: experience.title,
      description: experience.summary,
      startDate: experience.starts_at,
      endDate: experience.ends_at || undefined,
      eventStatus:
        status === 'cancelled'
          ? 'https://schema.org/EventCancelled'
          : status === 'sold_out'
            ? 'https://schema.org/EventMovedOnline'
            : 'https://schema.org/EventScheduled',
      eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
      location: experience.venue
        ? { '@type': 'Place', name: experience.venue }
        : undefined,
      image: experience.hero_image_url || undefined,
      offers: experience.booking_url
        ? {
            '@type': 'Offer',
            url: experience.booking_url,
            price: experience.ticket_price_cents != null ? experience.ticket_price_cents / 100 : undefined,
            priceCurrency: experience.currency || 'AUD',
            availability:
              status === 'bookable'
                ? 'https://schema.org/InStock'
                : 'https://schema.org/SoldOut',
          }
        : undefined,
      organizer: {
        '@type': 'Organization',
        name: 'Newcastle Digest Experiences',
        url: 'https://experiences.newcastledigest.com',
      },
    };
  }, [experience, status]);

  if (loading) {
    return <div className="px-5 py-24 text-brand-mute">Loading experience…</div>;
  }

  if (error || !experience) {
    return (
      <div className="px-5 py-24 max-w-2xl mx-auto space-y-4">
        <h1 className="font-display text-4xl text-brand-night">Not available</h1>
        <p className="text-brand-mute">{error || 'Experience not found.'}</p>
        <Link to="/events" className="btn-secondary w-fit">
          Upcoming experiences
        </Link>
      </div>
    );
  }

  const showBooking = canShowBookingCta(experience.status) && Boolean(experience.booking_url);

  return (
    <div className="pb-28">
      <DocumentMeta
        title={experience.seo_title || `${experience.title} | Newcastle Digest Experiences`}
        description={experience.seo_description || experience.summary}
        canonicalPath={`/experiences/${experience.slug}`}
        image={experience.hero_image_url || '/social-group.jpg'}
        jsonLd={jsonLd}
      />

      <section className="relative min-h-[52svh] md:min-h-[62svh] flex items-end overflow-hidden">
        <img
          src={experience.hero_image_url || '/social-group.jpg'}
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 hero-scrim" />
        <div className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-6 pt-28 pb-12">
          <p className="text-sm font-semibold tracking-wide text-brand-sand mb-3">
            {bookingStatusLabel(experience.status)}
            {experience.experience_type ? ` · ${experience.experience_type}` : ''}
          </p>
          <h1 className="font-display text-4xl sm:text-5xl md:text-6xl text-white tracking-tight leading-[1.05] max-w-3xl text-balance">
            {experience.title}
          </h1>
          {experience.partner?.display_name ? (
            <p className="mt-4 text-lg text-white/85">
              Newcastle Digest Experiences × {experience.partner.display_name}
            </p>
          ) : null}
        </div>
      </section>

      <section className="px-5 sm:px-6 py-12 md:py-16">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-10 lg:gap-14">
          <div className="lg:col-span-7 space-y-8">
            {experience.intro ? (
              <p className="text-xl text-brand-ink leading-relaxed">{experience.intro}</p>
            ) : (
              <p className="text-xl text-brand-ink leading-relaxed">{experience.summary}</p>
            )}
            {(experience.body || []).map((paragraph) => (
              <p key={paragraph.slice(0, 24)} className="text-lg text-brand-mute leading-relaxed">
                {paragraph}
              </p>
            ))}

            {experience.whats_included?.length ? (
              <DetailList title="What's included" items={experience.whats_included} />
            ) : null}
            {experience.what_to_expect?.length ? (
              <DetailList title="What to expect" items={experience.what_to_expect} />
            ) : null}
            {experience.what_to_bring?.length ? (
              <DetailList title="What to bring" items={experience.what_to_bring} />
            ) : null}
            {experience.accessibility_notes ? (
              <div className="space-y-2">
                <h2 className="font-display text-2xl text-brand-night">Accessibility</h2>
                <p className="text-brand-mute leading-relaxed">{experience.accessibility_notes}</p>
              </div>
            ) : null}
            {experience.faqs?.length ? (
              <div className="space-y-4">
                <h2 className="font-display text-2xl text-brand-night">FAQ</h2>
                {experience.faqs.map((faq) => (
                  <div key={faq.question} className="border-t border-brand-line pt-4">
                    <h3 className="font-semibold text-brand-night">{faq.question}</h3>
                    <p className="mt-2 text-brand-mute leading-relaxed">{faq.answer}</p>
                  </div>
                ))}
              </div>
            ) : null}

            {experience.partner ? (
              <div className="border border-brand-line p-6 md:p-8 space-y-3 bg-brand-mist/40">
                <p className="section-kicker">Partner</p>
                <h2 className="font-display text-3xl text-brand-night tracking-tight">
                  {experience.partner.display_name}
                </h2>
                {experience.partner.public_description ? (
                  <p className="text-brand-mute leading-relaxed">
                    {experience.partner.public_description}
                  </p>
                ) : null}
                {experience.partner.website_url ? (
                  <a
                    href={experience.partner.website_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-brand-tide font-semibold editorial-link"
                  >
                    Visit partner site
                    <ExternalLink size={14} />
                  </a>
                ) : null}
              </div>
            ) : null}

            {experience.sponsor_name ? (
              <div className="space-y-2">
                <p className="section-kicker">Supported by</p>
                <p className="font-display text-2xl text-brand-night">{experience.sponsor_name}</p>
                {experience.sponsor_blurb ? (
                  <p className="text-brand-mute">{experience.sponsor_blurb}</p>
                ) : null}
              </div>
            ) : null}
          </div>

          <aside className="lg:col-span-5">
            <div className="lg:sticky lg:top-28 border border-brand-line bg-white p-6 md:p-8 space-y-5">
              <h2 className="font-display text-2xl text-brand-night">Details</h2>
              <dl className="space-y-3 text-sm">
                {dateLabel ? (
                  <div>
                    <dt className="label-caps">When</dt>
                    <dd className="mt-1 text-brand-ink">
                      {dateLabel}
                      {endLabel ? ` – ${endLabel}` : ''}
                    </dd>
                  </div>
                ) : null}
                {experience.venue ? (
                  <div>
                    <dt className="label-caps">Where</dt>
                    <dd className="mt-1 text-brand-ink">{experience.venue}</dd>
                  </div>
                ) : null}
                {price ? (
                  <div>
                    <dt className="label-caps">Tickets</dt>
                    <dd className="mt-1 text-brand-ink">{price}</dd>
                  </div>
                ) : null}
                {experience.age_restriction ? (
                  <div>
                    <dt className="label-caps">Age</dt>
                    <dd className="mt-1 text-brand-ink">{experience.age_restriction}</dd>
                  </div>
                ) : null}
              </dl>

              {status === 'coming_soon' ? (
                <div className="space-y-3">
                  <p className="text-brand-mute text-sm leading-relaxed">
                    Tickets are not open yet. Join the related waitlist to hear when booking opens.
                  </p>
                  <Link to="/explore" className="btn-secondary w-full justify-center">
                    Explore ideas
                  </Link>
                </div>
              ) : null}

              {showBooking ? (
                <a
                  href={experience.booking_url!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary w-full justify-center"
                  onClick={() =>
                    trackEvent('booking_click', {
                      experienceId: experience.id,
                      bookingProvider: experience.booking_provider,
                      partnerId: experience.partner?.id,
                      sourcePlacement: 'experience_detail',
                    })
                  }
                >
                  Book on {experience.booking_provider === 'humanitix' ? 'Humanitix' : 'tickets'}
                  <ExternalLink size={14} />
                </a>
              ) : null}

              {status === 'sold_out' ? (
                <p className="text-sm text-brand-mute leading-relaxed">
                  This session is sold out. Join the waitlist on Explore for future dates — interest is not a ticket.
                </p>
              ) : null}

              {status === 'completed' ? (
                <div className="space-y-3">
                  <p className="text-sm text-brand-mute">This experience has finished.</p>
                  <Link to="/past" className="btn-secondary w-full justify-center">
                    Past experiences
                  </Link>
                </div>
              ) : null}

              {status === 'cancelled' ? (
                <p className="text-sm text-brand-mute leading-relaxed">
                  This experience has been cancelled.
                  {experience.booking_url
                    ? ' Check the original booking page for refund information.'
                    : ''}
                </p>
              ) : null}

              {experience.booking_conditions ? (
                <p className="text-xs text-brand-mute leading-relaxed">{experience.booking_conditions}</p>
              ) : null}

              {experience.idea ? (
                <p className="text-sm text-brand-mute pt-2 border-t border-brand-line">
                  Related idea:{' '}
                  <Link to="/explore" className="text-brand-tide font-semibold editorial-link">
                    {experience.idea.name}
                  </Link>
                </p>
              ) : null}
            </div>
          </aside>
        </div>
      </section>

      <section className="px-5 sm:px-6 pb-8">
        <div className="max-w-7xl mx-auto">
          <Link to="/events" className="inline-flex items-center gap-2 text-brand-tide font-semibold">
            All upcoming experiences
            <ArrowRight size={14} />
          </Link>
        </div>
      </section>
    </div>
  );
};

const DetailList: React.FC<{ title: string; items: string[] }> = ({ title, items }) => (
  <div className="space-y-3">
    <h2 className="font-display text-2xl text-brand-night">{title}</h2>
    <ul className="space-y-2 text-brand-mute">
      {items.map((item) => (
        <li key={item} className="flex gap-3">
          <span className="mt-2 h-1.5 w-1.5 rounded-full bg-brand-tide shrink-0" />
          <span className="leading-relaxed">{item}</span>
        </li>
      ))}
    </ul>
  </div>
);

export default ExperienceDetail;
