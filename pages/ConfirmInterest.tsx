import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { confirmInterest } from '../lib/api';

const ConfirmInterest: React.FC = () => {
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('Confirming…');
  const [devManagePath, setDevManagePath] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!token) {
        setStatus('error');
        setMessage('This confirmation link is invalid or has expired.');
        return;
      }
      try {
        const result = await confirmInterest(token);
        if (cancelled) return;
        setStatus('success');
        setMessage(result.message);
        if (result.devManagePath) setDevManagePath(result.devManagePath);
      } catch (error) {
        if (cancelled) return;
        setStatus('error');
        setMessage(error instanceof Error ? error.message : 'Unable to confirm.');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [token]);

  return (
    <div className="pb-28 px-5 sm:px-6">
      <div className="max-w-2xl mx-auto pt-10 md:pt-16 space-y-8">
        <p className="section-kicker">
          {status === 'loading' ? 'Confirming' : status === 'success' ? 'Confirmed' : 'Link issue'}
        </p>
        <h1 className="font-display text-5xl md:text-6xl text-brand-night tracking-tight">
          {status === 'loading' ? 'Confirming…' : status === 'success' ? 'You are in.' : 'Link issue'}
        </h1>
        <p className="text-xl text-brand-mute leading-relaxed">{message}</p>
        {devManagePath ? (
          <p className="text-sm text-brand-mute">
            Dev manage path:{' '}
            <Link to={devManagePath} className="underline text-brand-tide">
              {devManagePath}
            </Link>
          </p>
        ) : null}
        <div className="flex flex-wrap gap-3">
          <Link to="/explore" className="btn-primary">
            Explore ideas
          </Link>
          <Link to="/" className="btn-secondary">
            Home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ConfirmInterest;
