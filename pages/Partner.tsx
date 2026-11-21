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
    <div className="pb-32 px-6">
      <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-16">
        <div className="lg:col-span-5 pt-8 md:pt-16 space-y-8">
          <div className="flex items-center space-x-3">
            <span className="h-[1px] w-12 bg-gray-200" />
            <span className="text-[10px] uppercase tracking-widest font-black text-gray-400">Partner</span>
          </div>
          <h1 className="text-5xl md:text-6xl font-serif tracking-tightest leading-[0.92]">
            Build something with <span className="serif-display text-gray-300">Newcastle Digest</span>
          </h1>
          <div className="space-y-5 text-gray-500 font-light leading-relaxed text-lg">
            <p>
              We bring an established local audience, promotion, content and community-building experience.
              Newcastle Digest reaches 7,500+ newsletter subscribers plus a substantial Instagram following.
            </p>
            <p>
              We are open to co-hosting events, helping fill spaces, creating recurring activities and
              exploring commercial arrangements including shared ticket revenue. We will not promise
              specific revenue splits or guaranteed turnout beyond that verified reach.
            </p>
            <p>
              Already run dinners, classes, clubs or venues? Tell us what you do. Have a new idea? We want
              to hear that too.
            </p>
          </div>
          <p className="text-sm text-gray-400">
            Prefer email?{' '}
            <a href="mailto:events@newcastledigest.com" className="underline">
              events@newcastledigest.com
            </a>
          </p>
        </div>

        <div className="lg:col-span-7 pt-8 md:pt-16">
          <div className="border border-soft bg-brand-paper p-6 md:p-10">
            {status === 'success' ? (
              <div className="space-y-4 py-8">
                <p className="text-3xl font-serif italic">{feedback}</p>
                <Link to="/" className="text-[10px] uppercase tracking-widest font-black editorial-link inline-block">
                  Back home
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid md:grid-cols-2 gap-4">
                  <label className="block space-y-2">
                    <span className="text-[10px] uppercase tracking-widest font-black text-gray-400">Name</span>
                    <input
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full border border-soft px-4 py-3 text-sm focus:outline-none focus:border-brand-charcoal"
                    />
                  </label>
                  <label className="block space-y-2">
                    <span className="text-[10px] uppercase tracking-widest font-black text-gray-400">Email</span>
                    <input
                      required
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full border border-soft px-4 py-3 text-sm focus:outline-none focus:border-brand-charcoal"
                    />
                  </label>
                </div>
                <label className="block space-y-2">
                  <span className="text-[10px] uppercase tracking-widest font-black text-gray-400">
                    Business / organisation (optional)
                  </span>
                  <input
                    value={organisation}
                    onChange={(e) => setOrganisation(e.target.value)}
                    className="w-full border border-soft px-4 py-3 text-sm focus:outline-none focus:border-brand-charcoal"
                  />
                </label>
                <label className="block space-y-2">
                  <span className="text-[10px] uppercase tracking-widest font-black text-gray-400">
                    Type of collaboration
                  </span>
                  <select
                    value={collaborationType}
                    onChange={(e) => setCollaborationType(e.target.value as typeof collaborationType)}
                    className="w-full border border-soft px-4 py-3 text-sm bg-brand-paper focus:outline-none focus:border-brand-charcoal"
                  >
                    {COLLAB_TYPES.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block space-y-2">
                  <span className="text-[10px] uppercase tracking-widest font-black text-gray-400">
                    Your idea or existing activity
                  </span>
                  <textarea
                    required
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full border border-soft px-4 py-3 text-sm focus:outline-none focus:border-brand-charcoal"
                  />
                </label>
                <label className="block space-y-2">
                  <span className="text-[10px] uppercase tracking-widest font-black text-gray-400">
                    Relevant links (optional)
                  </span>
                  <input
                    value={links}
                    onChange={(e) => setLinks(e.target.value)}
                    className="w-full border border-soft px-4 py-3 text-sm focus:outline-none focus:border-brand-charcoal"
                    placeholder="Website, Instagram, Humanitix page…"
                  />
                </label>
                <label className="hidden" aria-hidden="true">
                  Website
                  <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
                </label>
                {status === 'error' ? <p className="text-sm text-red-700">{feedback}</p> : null}
                <button
                  type="submit"
                  disabled={status === 'loading'}
                  className="bg-brand-charcoal text-white px-8 py-4 rounded-full text-[10px] uppercase tracking-widest font-black disabled:opacity-60"
                >
                  {status === 'loading' ? 'Sending…' : 'Send enquiry'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Partner;
