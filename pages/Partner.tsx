import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { submitPartnerEnquiry } from '../lib/api';
import { trackEvent } from '../lib/analytics';

const COLLAB_TYPES = [
  { value: 'host', label: 'I host or run local activities' },
  { value: 'instructor', label: 'Instructor, coach or workshop host' },
  { value: 'venue', label: 'Restaurant, bar or venue' },
  { value: 'club', label: 'Sports club or activity organiser' },
  { value: 'sponsor', label: 'Sponsorship or support' },
  { value: 'idea', label: 'I have an idea for a new experience' },
  { value: 'other', label: 'Something else' },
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
      trackEvent('partner_submit', { collaborationType });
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
      <section className="px-5 sm:px-6 pt-4 md:pt-8 pb-12">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-10 lg:gap-16">
          <div className="lg:col-span-5 space-y-6">
            <p className="section-kicker">Partner</p>
            <h1 className="font-display text-5xl md:text-6xl text-brand-night tracking-tight leading-[1.02]">
              Run something with us.
            </h1>
            <div className="space-y-4 text-brand-mute text-lg leading-relaxed">
              <p>
                Newcastle Digest already reaches thousands of locals through the newsletter and Instagram. We
                have put on Dinner Club, trivia and Pilates — and we are looking for people to help do more.
              </p>
              <p>
                If you host activities, teach something, run a venue or have an idea, tell us. We can promote,
                fill seats and co-host. We will not promise guaranteed turnout or a fixed revenue split — we
                will be straight about what we can offer.
              </p>
            </div>
            <p className="text-sm text-brand-mute">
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
                      <span className="label-caps">Name</span>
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
                    <span className="label-caps">Business / organisation (optional)</span>
                    <input
                      value={organisation}
                      onChange={(e) => setOrganisation(e.target.value)}
                      className="field-input"
                    />
                  </label>
                  <label className="block space-y-2">
                    <span className="label-caps">Type of collaboration</span>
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
                    <span className="label-caps">Your idea or existing activity</span>
                    <textarea
                      required
                      rows={5}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="field-input"
                    />
                  </label>
                  <label className="block space-y-2">
                    <span className="label-caps">Relevant links (optional)</span>
                    <input
                      value={links}
                      onChange={(e) => setLinks(e.target.value)}
                      className="field-input"
                      placeholder="Website, Instagram, ticket page…"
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
