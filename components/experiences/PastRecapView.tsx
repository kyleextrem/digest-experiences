import React from 'react';
import { Link } from 'react-router-dom';
import type { PastExperienceRecap } from '../../lib/types';
import { formatExperienceDate } from '../../lib/status';
import { pastEditorialTone } from '../../lib/categoryVisuals';
import { getPastRecap } from '../../lib/pastRecaps';
import PastRecapEditorialGraphic from './PastRecapEditorialGraphic';
import DocumentMeta from '../DocumentMeta';

interface PastRecapViewProps {
  recap: PastExperienceRecap;
}

const PastRecapView: React.FC<PastRecapViewProps> = ({ recap }) => {
  const dateLabel = formatExperienceDate(recap.occurredOn);
  const tone = pastEditorialTone(recap.slug);
  const related = (recap.relatedSlugs || [])
    .map((slug) => getPastRecap(slug))
    .filter(Boolean);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: recap.title,
    description: recap.seoDescription,
    datePublished: recap.occurredOn,
    dateModified: recap.occurredOn,
    author: {
      '@type': 'Organization',
      name: 'Newcastle Digest',
    },
    publisher: {
      '@type': 'Organization',
      name: 'Newcastle Digest',
    },
    image: recap.hero?.src || undefined,
    mainEntityOfPage: `/past/${recap.slug}`,
  };

  return (
    <article className="pb-24">
      <DocumentMeta
        title={recap.seoTitle}
        description={recap.seoDescription}
        canonicalPath={`/past/${recap.slug}`}
        image={recap.hero?.src || '/social-group.jpg'}
        type="article"
        jsonLd={jsonLd}
      />

      <div className="px-5 sm:px-6 pt-2 md:pt-4">
        <div className="max-w-7xl mx-auto">
          <Link to="/past" className="text-sm font-semibold text-brand-mute hover:text-brand-night editorial-link">
            ← Past experiences
          </Link>
        </div>
      </div>

      {recap.layout === 'graphic-led' ? (
        <header className="px-5 sm:px-6 pt-8 md:pt-10">
          <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-8 lg:gap-12 items-end">
            <div className="lg:col-span-5 space-y-5">
              <p className="section-kicker">Recap</p>
              <h1 className="font-display text-5xl md:text-6xl text-brand-night tracking-tight leading-[1.02]">
                {recap.title}
              </h1>
              <p className="text-brand-mute text-lg">
                {dateLabel}
                <span className="mx-2 text-brand-line">·</span>
                {recap.venue}
              </p>
              {recap.attendeeNote ? (
                <p className="text-sm text-brand-mute">{recap.attendeeNote}</p>
              ) : null}
            </div>
            <div className="lg:col-span-7">
              <PastRecapEditorialGraphic
                title={recap.title}
                venue={recap.venue}
                dateLabel={dateLabel}
                tone={tone}
              />
            </div>
          </div>
        </header>
      ) : null}

      {recap.layout === 'photo-led' && recap.hero ? (
        <header className="pt-8 md:pt-10">
          <div className="px-5 sm:px-6 max-w-7xl mx-auto mb-8 md:mb-10 space-y-4">
            <p className="section-kicker">Recap</p>
            <h1 className="font-display text-5xl md:text-6xl text-brand-night tracking-tight leading-[1.02] max-w-3xl">
              {recap.title}
            </h1>
            <p className="text-brand-mute text-lg">
              {dateLabel}
              <span className="mx-2">·</span>
              {recap.venue}
            </p>
            {recap.attendeeNote ? (
              <p className="text-sm text-brand-mute">{recap.attendeeNote}</p>
            ) : null}
          </div>
          <div className="max-w-7xl mx-auto px-5 sm:px-6">
            <figure className="overflow-hidden border border-brand-line bg-brand-mist">
              <img
                src={recap.hero.src}
                alt={recap.hero.alt}
                className="w-full max-h-[70vh] object-cover object-center"
              />
              {recap.hero.caption ? (
                <figcaption className="px-5 py-3 text-sm text-brand-mute border-t border-brand-line">
                  {recap.hero.caption}
                </figcaption>
              ) : null}
            </figure>
          </div>
        </header>
      ) : null}

      {recap.layout === 'story-led' ? (
        <header className="px-5 sm:px-6 pt-8 md:pt-10">
          <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-8 lg:gap-14 items-start">
            <div className="lg:col-span-5 space-y-5 lg:pt-6">
              <p className="section-kicker">Recap</p>
              <h1 className="font-display text-5xl md:text-6xl text-brand-night tracking-tight leading-[1.02]">
                {recap.title}
              </h1>
              <p className="text-brand-mute text-lg">
                {dateLabel}
                <span className="mx-2">·</span>
                {recap.venue}
              </p>
              {recap.ticketNote ? (
                <p className="text-sm text-brand-mute">{recap.ticketNote}</p>
              ) : null}
            </div>
            <div className="lg:col-span-7">
              {recap.hero ? (
                <figure className="overflow-hidden border border-brand-line bg-brand-mist">
                  <img
                    src={recap.hero.src}
                    alt={recap.hero.alt}
                    className="w-full aspect-[4/5] md:aspect-[5/6] object-cover object-[center_35%]"
                  />
                  {recap.hero.caption ? (
                    <figcaption className="px-5 py-3 text-sm text-brand-mute border-t border-brand-line">
                      {recap.hero.caption}
                    </figcaption>
                  ) : null}
                </figure>
              ) : (
                <PastRecapEditorialGraphic
                  title={recap.title}
                  venue={recap.venue}
                  dateLabel={dateLabel}
                  tone={tone}
                />
              )}
            </div>
          </div>
        </header>
      ) : null}

      <div className="px-5 sm:px-6 mt-12 md:mt-16">
        <div className="max-w-2xl mx-auto space-y-6">
          {recap.body.map((paragraph) => (
            <p key={paragraph.slice(0, 48)} className="text-lg text-brand-ink leading-relaxed">
              {paragraph}
            </p>
          ))}

          {recap.details?.length ? (
            <div className="pt-4 space-y-5 border-t border-brand-line">
              {recap.details.map((detail) => (
                <p key={detail.slice(0, 48)} className="text-lg text-brand-ink leading-relaxed">
                  {detail}
                </p>
              ))}
            </div>
          ) : null}

          {recap.collaborators?.length ? (
            <div className="pt-8">
              <p className="label-caps mb-3">With thanks</p>
              <ul className="space-y-2">
                {recap.collaborators.map((person) => (
                  <li key={person.name} className="text-brand-night">
                    <span className="font-semibold">{person.name}</span>
                    {person.role ? (
                      <span className="text-brand-mute"> — {person.role}</span>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </div>

      {recap.gallery && recap.gallery.length > 0 ? (
        <div className="px-5 sm:px-6 mt-14 md:mt-16">
          <div className="max-w-7xl mx-auto">
            <p className="label-caps mb-5">From the night</p>
            <div
              className={`grid gap-4 ${
                recap.gallery.length === 1 ? 'max-w-xl md:max-w-2xl' : 'md:grid-cols-2'
              }`}
            >
              {recap.gallery.map((photo) => {
                const portrait = /garage-girls|social-group/i.test(photo.src);
                return (
                  <figure
                    key={photo.src}
                    className="overflow-hidden border border-brand-line bg-brand-mist"
                  >
                    <img
                      src={photo.src}
                      alt={photo.alt}
                      className={`w-full object-cover ${
                        portrait ? 'aspect-[3/4] object-[center_20%]' : 'aspect-[4/3] object-center'
                      }`}
                      loading="lazy"
                    />
                    {photo.caption ? (
                      <figcaption className="px-4 py-3 text-sm text-brand-mute border-t border-brand-line">
                        {photo.caption}
                      </figcaption>
                    ) : null}
                  </figure>
                );
              })}
            </div>
          </div>
        </div>
      ) : null}

      <div className="px-5 sm:px-6 mt-16 md:mt-20">
        <div className="max-w-3xl mx-auto border border-brand-line bg-brand-mist/50 p-8 md:p-10 space-y-5">
          <h2 className="font-display text-3xl md:text-4xl text-brand-night tracking-tight leading-tight">
            {recap.cta.label}
          </h2>
          {recap.cta.supporting ? (
            <p className="text-brand-mute leading-relaxed">{recap.cta.supporting}</p>
          ) : null}
          <Link to={recap.cta.href} className="btn-primary w-fit">
            {recap.cta.href === '/dinners'
              ? 'Dinner Club notify list'
              : recap.cta.href === '/explore'
                ? 'See the ideas'
                : 'Join the list'}
          </Link>
        </div>
      </div>

      {related.length > 0 ? (
        <div className="px-5 sm:px-6 mt-16">
          <div className="max-w-7xl mx-auto border-t border-brand-line pt-10">
            <p className="label-caps mb-6">Also from Experiences</p>
            <div className="grid sm:grid-cols-2 gap-4">
              {related.map((item) =>
                item ? (
                  <Link
                    key={item.slug}
                    to={`/past/${item.slug}`}
                    className="border border-brand-line bg-white p-5 hover:border-brand-night/35 transition-colors focus-ring"
                  >
                    <p className="text-sm text-brand-tide mb-2">
                      {formatExperienceDate(item.occurredOn)}
                    </p>
                    <p className="font-display text-2xl text-brand-night tracking-tight">{item.title}</p>
                    <p className="mt-2 text-sm text-brand-mute">{item.venue}</p>
                  </Link>
                ) : null
              )}
            </div>
          </div>
        </div>
      ) : null}
    </article>
  );
};

export default PastRecapView;
