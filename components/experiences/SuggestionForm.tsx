import React, { useState } from 'react';
import { submitSuggestion } from '../../lib/api';
import { trackEvent } from '../../lib/analytics';

const SuggestionForm: React.FC = () => {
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
    <div className="border border-soft bg-brand-clay/20 p-6 md:p-10 space-y-6">
      <div className="space-y-3">
        <h3 className="text-3xl font-serif tracking-tight">Got an idea we have not listed?</h3>
        <p className="text-gray-500 font-light leading-relaxed">
          Tell us what you would actually show up for. Suggestions are reviewed by the team and are not published automatically.
        </p>
      </div>

      {status === 'success' ? (
        <p className="text-lg font-serif italic">{message}</p>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block space-y-2">
            <span className="text-[10px] uppercase tracking-widest font-black text-gray-400">Your idea</span>
            <textarea
              required
              rows={4}
              value={suggestion}
              onChange={(event) => setSuggestion(event.target.value)}
              className="w-full border border-soft bg-brand-paper px-4 py-3 text-sm focus:outline-none focus:border-brand-charcoal"
              placeholder="e.g. Sunday coastal walk club finishing with coffee in Merewether"
            />
          </label>
          <div className="grid md:grid-cols-2 gap-4">
            <label className="block space-y-2">
              <span className="text-[10px] uppercase tracking-widest font-black text-gray-400">Name (optional)</span>
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="w-full border border-soft bg-brand-paper px-4 py-3 text-sm focus:outline-none focus:border-brand-charcoal"
              />
            </label>
            <label className="block space-y-2">
              <span className="text-[10px] uppercase tracking-widest font-black text-gray-400">Email (optional)</span>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="w-full border border-soft bg-brand-paper px-4 py-3 text-sm focus:outline-none focus:border-brand-charcoal"
              />
            </label>
          </div>
          <label className="hidden" aria-hidden="true">
            Website
            <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
          </label>
          {status === 'error' ? <p className="text-sm text-red-700">{message}</p> : null}
          <button
            type="submit"
            disabled={status === 'loading'}
            className="border border-brand-charcoal px-6 py-3 rounded-full text-[10px] uppercase tracking-widest font-black hover:bg-brand-charcoal hover:text-white transition-colors disabled:opacity-60"
          >
            {status === 'loading' ? 'Sending…' : 'Submit idea'}
          </button>
        </form>
      )}
    </div>
  );
};

export default SuggestionForm;
