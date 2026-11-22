import React, { useState } from 'react';
import { submitSuggestion } from '../../lib/api';
import { trackEvent } from '../../lib/analytics';

interface SuggestionFormProps {
  title?: string;
  subtitle?: string;
}

const SuggestionForm: React.FC<SuggestionFormProps> = ({
  title = 'Got another idea?',
  subtitle = "Tell us what you'd actually turn up for. We read every suggestion.",
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [suggestion, setSuggestion] = useState('');
  const [website, setWebsite] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setStatus('loading');
    try {
      const result = await submitSuggestion({
        name: name.trim() || undefined,
        email: email.trim() || undefined,
        suggestion: suggestion.trim(),
        website,
      });
      setStatus('success');
      setMessage(result.message);
      trackEvent('suggestion_submit');
      setName('');
      setEmail('');
      setSuggestion('');
    } catch (error) {
      setStatus('error');
      setMessage(error instanceof Error ? error.message : 'Something went wrong.');
    }
  };

  return (
    <div className="border border-brand-line bg-brand-mist/40 p-6 md:p-8 space-y-5">
      <div className="space-y-3">
        <h3 className="font-display text-3xl text-brand-night tracking-tight">{title}</h3>
        <p className="text-brand-mute leading-relaxed">{subtitle}</p>
      </div>

      {status === 'success' ? (
        <p className="font-display text-2xl italic text-brand-night">{message}</p>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block space-y-2">
            <span className="label-caps">Your idea</span>
            <textarea
              required
              rows={4}
              value={suggestion}
              onChange={(event) => setSuggestion(event.target.value)}
              className="field-input"
              placeholder="e.g. Sunday coastal walk finishing with coffee in Merewether"
            />
          </label>
          <div className="grid md:grid-cols-2 gap-4">
            <label className="block space-y-2">
              <span className="label-caps">Name (optional)</span>
              <input value={name} onChange={(event) => setName(event.target.value)} className="field-input" />
            </label>
            <label className="block space-y-2">
              <span className="label-caps">Email (optional)</span>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="field-input"
              />
            </label>
          </div>
          <label className="hidden" aria-hidden="true">
            Website
            <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
          </label>
          {status === 'error' ? <p className="text-sm text-red-700">{message}</p> : null}
          <button type="submit" disabled={status === 'loading'} className="btn-secondary disabled:opacity-60">
            {status === 'loading' ? 'Sending…' : 'Send idea'}
          </button>
        </form>
      )}
    </div>
  );
};

export default SuggestionForm;
