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
    <div className="pb-32 px-6">
      <div className="max-w-2xl mx-auto pt-16 md:pt-24 space-y-8">
        <h1 className="text-5xl font-serif tracking-tight">
          {status === 'loading' ? 'Confirming…' : status === 'success' ? 'You are in.' : 'Link issue'}
        </h1>
        <p className="text-xl text-gray-500 font-light leading-relaxed">{message}</p>
        {devManagePath ? (
          <p className="text-sm text-gray-400">
            Dev manage path:{' '}
            <Link to={devManagePath} className="underline">
              {devManagePath}
            </Link>
          </p>
        ) : null}
        <div className="flex flex-wrap gap-4">
          <Link
            to="/explore"
            className="bg-brand-charcoal text-white px-7 py-4 rounded-full text-[10px] uppercase tracking-widest font-black"
          >
            Explore ideas
          </Link>
          <Link
            to="/"
            className="border border-soft px-7 py-4 rounded-full text-[10px] uppercase tracking-widest font-black"
          >
            Home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ConfirmInterest;
