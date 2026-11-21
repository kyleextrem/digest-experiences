import React, { useState } from 'react';
import { getSupabaseBrowserClient } from '../../lib/supabaseBrowser';

interface AdminLoginProps {
  onSignedIn: () => void;
}

const AdminLogin: React.FC<AdminLoginProps> = ({ onSignedIn }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      const supabase = getSupabaseBrowserClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
      if (signInError) throw signInError;
      onSignedIn();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[60vh] flex items-center justify-center px-6">
      <form onSubmit={handleSubmit} className="w-full max-w-md border border-soft p-8 space-y-5 bg-brand-paper">
        <h1 className="text-3xl font-serif">Admin</h1>
        <p className="text-sm text-gray-500 font-light">
          Sign in with an allowlisted Experiences admin account.
        </p>
        <label className="block space-y-2">
          <span className="text-[10px] uppercase tracking-widest font-black text-gray-400">Email</span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border border-soft px-4 py-3 text-sm"
          />
        </label>
        <label className="block space-y-2">
          <span className="text-[10px] uppercase tracking-widest font-black text-gray-400">Password</span>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border border-soft px-4 py-3 text-sm"
          />
        </label>
        {error ? <p className="text-sm text-red-700">{error}</p> : null}
        <button
          type="submit"
          disabled={loading}
          className="bg-brand-charcoal text-white px-6 py-3 rounded-full text-[10px] uppercase tracking-widest font-black disabled:opacity-60"
        >
          {loading ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </div>
  );
};

export default AdminLogin;
