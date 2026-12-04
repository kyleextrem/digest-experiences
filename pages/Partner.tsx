import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { submitPartnerEnquiry } from '../lib/api';
import { trackEvent } from '../lib/analytics';
import DocumentMeta from '../components/DocumentMeta';

const COLLAB_TYPES = [
  { value: 'host', label: 'Deliver a collaborative experience' },
  { value: 'sponsor', label: 'Sponsor an experience' },
  { value: 'idea', label: 'Suggest an experience concept' },
  { value: 'instructor', label: 'Instructor, coach or workshop host' },
  { value: 'venue', label: 'Restaurant, bar or venue' },
  { value: 'club', label: 'Sports club or activity organiser' },
  { value: 'other', label: 'Other commercial partnership' },
] as const;

const Partner: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [organisation, setOrganisation] = useState('');
  const [collaborationType, setCollaborationType] = useState<(typeof COLLAB_TYPES)[number]['value']>('host');
  const [message, setMessage] = useState('');
  const [links, setLinks] = useState('');
  const [website, setWebsite] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setStatus('loading');
    try {
      const result = await submitPartnerEnquiry({
        name: name.trim(),
        email: email.trim(),
        organisation: organisation.trim() || undefined,
        collaborationType,
        message: message.trim(),
        links: links.trim() || undefined,
        website,
      });
      setStatus('success');
      setFeedback(result.message);
      trackEvent(
        collaborationType === 'sponsor' ? 'sponsorship_enquiry' : 'partner_submit',
        { collaborationType }
      );
      setName('');
      setEmail('');
      setOrganisation('');
      setMessage('');
      setLinks('');
    } catch (error) {
      setStatus('error');
      setFeedback(error instanceof Error ? error.message : 'Something went wrong.');
    }
  };

  return (
    <div className="pb-28">
      <DocumentMeta
        title="Partner with Newcastle Digest Experiences"
        description="You've got the experience. We've got the community. Partner with Newcastle Digest to create curated local experiences."
        canonicalPath="/partner"
      />

      <section className="px-5 sm:px-6 pt-4 md:pt-8 pb-12 border-b border-brand-line">
        <div className="max-w-3xl space-y-5">
          <p className="section-kicker">Partner</p>
          <h1 className="font-display text-5xl md:text-6xl text-brand-night tracking-tight leading-[1.02]">
            You've got the experience. We've got the community.
          </h1>
          <p className="text-lg text-brand-mute leading-relaxed">
            We partner with local businesses to create memorable experiences for Newcastle locals. From
            creative workshops and behind-the-scenes tours to food, fitness and everything in between.
          </p>
        </div>
      </section>

      <section className="px-5 sm:px-6 py-14 md:py-20 border-b border-brand-line">
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-10">
          <div className="space-y-3">
            <p className="section-kicker">Audience</p>
            <h2 className="font-display text-3xl text-brand-night tracking-tight">
              Newcastle Digest reaches locals who show up.
            </h2>
            <ul className="space-y-2 text-brand-mute text-lg">
              <li>7,500+ newsletter subscribers</li>
              <li>8,000+ Instagram followers</li>
            </ul>
          </div>
          <div className="space-y-4">
            <p className="section-kicker">How it works</p>
            <ol className="space-y-4 text-brand-mute leading-relaxed">
              <li>
                <span className="font-semibold text-brand-night">1. Create the experience together.</span>{' '}
                We shape a session that fits your craft and our community.
              </li>
              <li>
                <span className="font-semibold text-brand-night">2. We bring the audience.</span> Newcastle
                Digest promotes the activity through our channels.
              </li>
              <li>
                <span className="font-semibold text-brand-night">3. You deliver.</span> You run the agreed
                experience; tickets stay on Humanitix or your approved booking link.
              </li>
            </ol>
          </div>
        </div>
      </section>

      <section className="px-5 sm:px-6 py-14 border-b border-brand-line">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 space-y-4">
            <h2 className="font-display text-3xl text-brand-night tracking-tight">
              Who this is for
            </h2>
            <p className="text-brand-mute leading-relaxed">
              Coffee roasters, pottery studios, candle makers, florists, cooking schools, bakeries,
              fitness and wellness businesses, and local creative studios — plus other experience
              providers with something worth sharing.
            </p>
            <p className="text-sm text-brand-mute">
              We do not list unconfirmed businesses as existing partners.
            </p>
          </div>
          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-display text-3xl text-brand-night tracking-tight">
              Event sponsorship
            </h2>
            <p className="text-brand-mute leading-relaxed">
              Businesses can also financially support experiences through presenting or supporting
              sponsorship, product sampling, digital promotion, or agreed brand recognition. Arrangements
              depend on the experience and commercial agreement — we do not publish fixed sponsorship
              prices here.
            </p>
            <p className="text-sm text-brand-mute">
              Broader advertising opportunities live on the main Digest site:{' '}
              <a
                href="https://www.newcastledigest.com/work?product=experiences-collaboration"
                target="_blank"
                rel="noopener noreferrer"
                className="text-brand-tide font-semibold editorial-link"
              >
                newcastledigest.com/work
              </a>
              .
            </p>
          </div>
        </div>
      </section>

      <section className="px-5 sm:px-6 py-14 md:py-20">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-10 lg:gap-16">
          <div className="lg:col-span-5 space-y-4">
            <p className="section-kicker">Enquiry</p>
            <h2 className="font-display text-4xl text-brand-night tracking-tight">
              Tell us what you have in mind.
            </h2>
            <p className="text-brand-mute leading-relaxed">
              Prefer email?{' '}
              <a href="mailto:events@newcastledigest.com" className="text-brand-tide font-semibold underline">
                events@newcastledigest.com
              </a>
            </p>
          </div>

          <div className="lg:col-span-7">
            <div className="border border-brand-line bg-white p-6 md:p-9">
              {status === 'success' ? (
                <div className="space-y-4 py-6">
                  <p className="font-display text-3xl italic text-brand-night">{feedback}</p>
                  <Link to="/" className="btn-secondary w-fit">
                    Back home
                  </Link>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid md:grid-cols-2 gap-4">
                    <label className="block space-y-2">
                      <span className="label-caps">Contact name</span>
                      <input required value={name} onChange={(e) => setName(e.target.value)} className="field-input" />
                    </label>
                    <label className="block space-y-2">
                      <span className="label-caps">Email</span>
                      <input
                        required
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="field-input"
                      />
                    </label>
                  </div>
                  <label className="block space-y-2">
                    <span className="label-caps">Business name</span>
                    <input
                      value={organisation}
                      onChange={(e) => setOrganisation(e.target.value)}
                      className="field-input"
                    />
                  </label>
                  <label className="block space-y-2">
                    <span className="label-caps">Type of partnership</span>
                    <select
                      value={collaborationType}
                      onChange={(e) => setCollaborationType(e.target.value as typeof collaborationType)}
                      className="field-input"
                    >
                      {COLLAB_TYPES.map((type) => (
                        <option key={type.value} value={type.value}>
                          {type.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block space-y-2">
                    <span className="label-caps">Proposed experience or notes</span>
                    <textarea
                      required
                      rows={5}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="field-input"
                    />
                  </label>
                  <label className="block space-y-2">
                    <span className="label-caps">Website or social (optional)</span>
                    <input
                      value={links}
                      onChange={(e) => setLinks(e.target.value)}
                      className="field-input"
                      placeholder="Website, Instagram…"
                    />
                  </label>
                  <label className="hidden" aria-hidden="true">
                    Website
                    <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
                  </label>
                  {status === 'error' ? <p className="text-sm text-red-700">{feedback}</p> : null}
                  <button type="submit" disabled={status === 'loading'} className="btn-primary disabled:opacity-60">
                    {status === 'loading' ? 'Sending…' : 'Send enquiry'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Partner;
