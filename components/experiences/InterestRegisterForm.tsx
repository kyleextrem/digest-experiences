import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { registerInterests } from '../../lib/api';
import { trackEvent } from '../../lib/analytics';
import type { ExperienceIdea } from '../../lib/types';

interface InterestRegisterFormProps {
  selectedIdeas: ExperienceIdea[];
  onClearSelection?: () => void;
  title?: string;
  subtitle?: string;
}

const InterestRegisterForm: React.FC<InterestRegisterFormProps> = ({
  selectedIdeas,
  onClearSelection,
  title = 'Register your interest',
  subtitle = 'We will email you a confirmation link. Nothing is saved until you confirm.',
}) => {
  const [firstName, setFirstName] = useState('');
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const [devPath, setDevPath] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!consent) {
      setStatus('error');
      setMessage('Please confirm you are happy to receive Experiences updates.');
      return;
    }

    setStatus('loading');
    setMessage('');
    setDevPath(null);

    try {
      const result = await registerInterests({
        firstName: firstName.trim(),
        email: email.trim(),
        ideaIds: selectedIdeas.map((idea) => idea.id),
        marketingConsent: true,
        website,
      });
      setStatus('success');
      setMessage(result.message);
      trackEvent('waitlist_submit', { interestCount: selectedIdeas.length });
      if (result.devConfirmPath) setDevPath(result.devConfirmPath);
      setFirstName('');
      setEmail('');
      setConsent(false);
      onClearSelection?.();
    } catch (error) {
      setStatus('error');
      setMessage(error instanceof Error ? error.message : 'Something went wrong.');
    }
  };

  return (
    <div className="border border-soft bg-brand-paper p-6 md:p-10 space-y-8">
      <div className="space-y-3">
        <h3 className="text-3xl md:text-4xl font-serif tracking-tight">{title}</h3>
        <p className="text-gray-500 font-light leading-relaxed">{subtitle}</p>
        {selectedIdeas.length > 0 ? (
          <p className="text-sm text-gray-400">
            Selected: {selectedIdeas.map((idea) => idea.name).join(', ')}
          </p>
        ) : (
          <p className="text-sm text-gray-400">
            No specific activities selected — you will join the general Experiences updates list.
          </p>
        )}
      </div>

      {status === 'success' ? (
        <div className="space-y-4 bg-brand-clay/40 border border-soft p-6">
          <p className="text-lg font-serif italic text-brand-charcoal">{message}</p>
          <p className="text-sm text-gray-500 font-light">
            Already confirmed before? Use the link in your email to update interests securely.
          </p>
          {devPath ? (
            <p className="text-xs text-gray-400">
              Dev confirm path:{' '}
              <Link to={devPath} className="underline">
                {devPath}
              </Link>
            </p>
          ) : null}
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid md:grid-cols-2 gap-4">
            <label className="block space-y-2">
              <span className="text-[10px] uppercase tracking-widest font-black text-gray-400">First name</span>
              <input
                required
                value={firstName}
                onChange={(event) => setFirstName(event.target.value)}
                className="w-full border border-soft bg-brand-paper px-4 py-3 text-sm focus:outline-none focus:border-brand-charcoal"
                autoComplete="given-name"
              />
            </label>
            <label className="block space-y-2">
              <span className="text-[10px] uppercase tracking-widest font-black text-gray-400">Email</span>
              <input
                required
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="w-full border border-soft bg-brand-paper px-4 py-3 text-sm focus:outline-none focus:border-brand-charcoal"
                autoComplete="email"
              />
            </label>
          </div>

          {/* Honeypot */}
          <label className="hidden" aria-hidden="true">
            Website
            <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
          </label>

          <label className="flex items-start gap-3 text-sm text-gray-500 font-light leading-relaxed">
            <input
              type="checkbox"
              checked={consent}
              onChange={(event) => setConsent(event.target.checked)}
              className="mt-1"
              required
            />
            <span>
              I agree to receive Newcastle Digest Experiences updates about activities I am interested in.
              This is separate from the main Newcastle Digest newsletter.{' '}
              <Link to="/privacy" className="underline hover:text-brand-charcoal">
                Privacy
              </Link>
            </span>
          </label>

          {status === 'error' ? <p className="text-sm text-red-700">{message}</p> : null}

          <button
            type="submit"
            disabled={status === 'loading'}
            className="bg-brand-charcoal text-white px-8 py-4 rounded-full text-[10px] uppercase tracking-widest font-black hover:scale-105 active:scale-95 transition-transform disabled:opacity-60"
          >
            {status === 'loading' ? 'Sending…' : 'Email me a confirmation link'}
          </button>
        </form>
      )}
    </div>
  );
};

export default InterestRegisterForm;
