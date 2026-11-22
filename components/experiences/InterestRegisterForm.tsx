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
  title = 'Join the list',
  subtitle = 'Leave your details and we will email a confirmation link.',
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
      setMessage('Please tick the box so we know you are happy to hear from us.');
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
    <div className="border border-brand-line bg-white p-6 md:p-8 space-y-6">
      <div className="space-y-3">
        <h3 className="font-display text-3xl text-brand-night tracking-tight">{title}</h3>
        <p className="text-brand-mute leading-relaxed">{subtitle}</p>
        {selectedIdeas.length > 0 ? (
          <p className="text-sm text-brand-night">
            {selectedIdeas.map((idea) => idea.name).join(' · ')}
          </p>
        ) : (
          <p className="text-sm text-brand-mute">
            No picks yet — you will just get general Experiences updates.
          </p>
        )}
      </div>

      {status === 'success' ? (
        <div className="border border-brand-line bg-brand-mist/60 p-5 space-y-3">
          <p className="font-display text-2xl text-brand-night italic">{message}</p>
          <p className="text-sm text-brand-mute">
            Already on the list? Use the link in your email to update what you are interested in.
          </p>
          {devPath ? (
            <p className="text-xs text-brand-mute">
              Dev confirm path:{' '}
              <Link to={devPath} className="underline text-brand-tide">
                {devPath}
              </Link>
            </p>
          ) : null}
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid md:grid-cols-2 gap-4">
            <label className="block space-y-2">
              <span className="label-caps">First name</span>
              <input
                required
                value={firstName}
                onChange={(event) => setFirstName(event.target.value)}
                className="field-input"
                autoComplete="given-name"
              />
            </label>
            <label className="block space-y-2">
              <span className="label-caps">Email</span>
              <input
                required
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="field-input"
                autoComplete="email"
              />
            </label>
          </div>

          <label className="hidden" aria-hidden="true">
            Website
            <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
          </label>

          <label className="flex items-start gap-3 text-sm text-brand-mute leading-relaxed">
            <input
              type="checkbox"
              checked={consent}
              onChange={(event) => setConsent(event.target.checked)}
              className="mt-1 h-4 w-4 accent-brand-tide"
              required
            />
            <span>
              Keep me updated about Newcastle Digest Experiences. Separate from the main Digest newsletter.{' '}
              <Link to="/privacy" className="underline text-brand-tide">
                Privacy
              </Link>
            </span>
          </label>

          {status === 'error' ? <p className="text-sm text-red-700">{message}</p> : null}

          <button type="submit" disabled={status === 'loading'} className="btn-primary disabled:opacity-60">
            {status === 'loading' ? 'Sending…' : 'Send me a confirmation link'}
          </button>
        </form>
      )}
    </div>
  );
};

export default InterestRegisterForm;
