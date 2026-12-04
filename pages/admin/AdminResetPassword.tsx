import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getSupabaseBrowserClient } from '../../lib/supabaseBrowser';

type Status = 'checking' | 'ready' | 'saving' | 'done' | 'invalid';

const AdminResetPassword: React.FC = () => {
  const [params] = useSearchParams();
  const [status, setStatus] = useState<Status>('checking');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    const supabase = getSupabaseBrowserClient();

    const markReady = () => {
      if (!cancelled) setStatus('ready');
    };
    const markInvalid = () => {
      if (!cancelled) setStatus('invalid');
    };

    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        markReady();
      }
    });

    (async () => {
      const tokenHash = params.get('token_hash');
      const type = params.get('type');

      // Custom recovery emails land with token_hash so we avoid Auth redirect allowlists.
      if (tokenHash && type === 'recovery') {
        const { error: verifyError } = await supabase.auth.verifyOtp({
          token_hash: tokenHash,
          type: 'recovery',
        });
        if (cancelled) return;
        if (verifyError) {
          markInvalid();
          return;
        }
        // Drop secrets from the address bar after the session is established.
        window.history.replaceState({}, document.title, '/admin/reset-password');
        markReady();
        return;
      }

      const { data: sessionData } = await supabase.auth.getSession();
      if (cancelled) return;
      if (sessionData.session) {
        markReady();
        return;
      }

      window.setTimeout(async () => {
        if (cancelled) return;
        const { data: retry } = await supabase.auth.getSession();
        if (retry.session) {
          markReady();
          return;
        }
        markInvalid();
      }, 800);
    })();

    return () => {
      cancelled = true;
      data.subscription.unsubscribe();
    };
  }, [params]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');

    if (password.length < 10) {
      setError('Use at least 10 characters.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }

    setStatus('saving');
    try {
      const supabase = getSupabaseBrowserClient();
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) throw updateError;
      setStatus('done');
    } catch (err) {
      setStatus('ready');
      setError(err instanceof Error ? err.message : 'Unable to update password.');
    }
  };

  return (
    <div className="min-h-[60vh] flex items-center justify-center px-6">
      <div className="w-full max-w-md border border-soft p-8 space-y-5 bg-brand-paper">
        <h1 className="text-3xl font-serif">Set admin password</h1>
        <p className="text-sm text-gray-500 font-light">
          Choose a new password for your Newcastle Digest Experiences admin account.
        </p>

        {status === 'checking' ? <p className="text-sm text-gray-400">Checking reset link…</p> : null}

        {status === 'invalid' ? (
          <div className="space-y-4">
            <p className="text-sm text-red-700">
              This reset link is invalid or has expired. Request a fresh link and try again.
            </p>
            <Link to="/admin" className="text-[10px] uppercase tracking-widest font-black editorial-link">
              Back to admin sign in
            </Link>
          </div>
        ) : null}

        {status === 'done' ? (
          <div className="space-y-4">
            <p className="text-sm text-brand-night">
              Your password has been updated. You can sign in with it now.
            </p>
            <Link to="/admin" className="btn-primary w-fit">
              Go to admin sign in
            </Link>
          </div>
        ) : null}

        {status === 'ready' || status === 'saving' ? (
          <form onSubmit={handleSubmit} className="space-y-5">
            <label className="block space-y-2">
              <span className="text-[10px] uppercase tracking-widest font-black text-gray-400">
                New password
              </span>
              <input
                type="password"
                required
                minLength={10}
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full border border-soft px-4 py-3 text-sm"
              />
            </label>
            <label className="block space-y-2">
              <span className="text-[10px] uppercase tracking-widest font-black text-gray-400">
                Confirm password
              </span>
              <input
                type="password"
                required
                minLength={10}
                autoComplete="new-password"
                value={confirm}
                onChange={(event) => setConfirm(event.target.value)}
                className="w-full border border-soft px-4 py-3 text-sm"
              />
            </label>
            {error ? <p className="text-sm text-red-700">{error}</p> : null}
            <button
              type="submit"
              disabled={status === 'saving'}
              className="bg-brand-charcoal text-white px-6 py-3 rounded-full text-[10px] uppercase tracking-widest font-black disabled:opacity-60"
            >
              {status === 'saving' ? 'Saving…' : 'Save password'}
            </button>
          </form>
        ) : null}
      </div>
    </div>
  );
};

export default AdminResetPassword;
