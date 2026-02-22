import React, { useState } from 'react';
import logo from '../../0833fc58-8a0e-47be-bab1-7b8f4361811f.png';

interface LoginProps {
  onLogin: (token: string) => void;
}

export function Login({ onLogin }: LoginProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('http://localhost:3001/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: username, password }),
      });

      const data = await response.json();

      if (response.ok) {
        onLogin(data.access_token);
      } else {
        setError(data.message || 'Invalid credentials');
      }
    } catch (err) {
      setError('Connection refused. Is the backend running?');
    } finally {
      setIsLoading(false);
    }
  };


  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center">
      <div className="bg-white p-12 rounded-sm shadow-md w-full max-w-md border border-slate-200">
        <div className="flex flex-col items-center mb-8">
          <div className="-mb-10">
            <img src={logo} alt="Al Aiza Enterprises Logo" className="w-80 h-auto object-contain" />
          </div>
          <h1 className="text-2xl text-primary font-bold tracking-tight">Al Aiza Enterprises</h1>
          <p className="text-sm text-slate-600 mt-2">Sales Tax Invoice Integration Portal</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-sm text-sm text-red-600">
              {error}
            </div>
          )}
          <div>
            <label htmlFor="username" className="block text-sm text-slate-700 mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-slate-900"
              required
              disabled={isLoading}
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm text-slate-700 mb-1.5">
              Password
            </label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-slate-900"
              required
              disabled={isLoading}
            />
          </div>

          <button
            type="submit"
            className="w-full bg-primary text-white py-2.5 rounded-sm hover:bg-primary/90 transition-colors disabled:opacity-50"
            disabled={isLoading}
          >
            {isLoading ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>


        <p className="text-xs text-center text-slate-500 mt-8">
          Authorized Access Only • FBR Compliant System
        </p>
      </div>
    </div>
  );
}
