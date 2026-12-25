import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Language } from '../types';
import { Shield, UserCheck, Lock, Mail, AlertCircle, X, Stethoscope } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, language }) => {
  const { user, profile, isStaff, loginEmail, registerEmail, logout } = useAuth();
  const [mode, setMode] = useState<'signin' | 'register'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [role, setRole] = useState<'client' | 'staff'>('staff');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (mode === 'signin') {
        await loginEmail(email, password);
      } else {
        await registerEmail(email, password, displayName, role);
      }
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoStaffLogin = async () => {
    setError(null);
    setLoading(true);
    try {
      // Use standard staff test account or register if not existing
      const demoEmail = 'nurse.boitumelo@tebelopele.org.bw';
      const demoPass = 'Tebelopele2026!';
      try {
        await loginEmail(demoEmail, demoPass);
      } catch {
        // If not registered yet, register demo staff account
        await registerEmail(demoEmail, demoPass, 'Sister Boitumelo Modise (RN)', 'staff');
      }
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to authenticate demo staff.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
      <div className="bg-white rounded-lg shadow-xl border border-[#16324F]/20 w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-150">
        {/* Header */}
        <div className="bg-[#16324F] px-5 py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-[#C68A2E]" />
            <h3 className="font-serif font-bold text-lg">
              {language === 'en' ? 'Firebase Authentication' : 'Boitsebi jwa Tebelopele'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white p-1 rounded hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {/* Active status */}
          <div className="p-3 bg-[#F3F1EC] rounded-md border border-[#16324F]/10 text-xs">
            <div className="flex items-center justify-between mb-1">
              <span className="font-semibold text-[#16324F]">Current Status:</span>
              <span className="inline-flex items-center gap-1 font-bold text-[#C68A2E]">
                {user?.isAnonymous ? 'Zero-Omang Anonymous Client' : `${profile?.role?.toUpperCase()} (${profile?.displayName})`}
              </span>
            </div>
            <p className="text-gray-600 text-[11px]">
              Session UID: <code className="bg-white px-1.5 py-0.5 rounded border border-gray-200">{user?.uid?.slice(0, 14)}...</code>
            </p>
          </div>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-md text-red-700 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Quick Staff Demo Sign In */}
          <div className="pt-1 pb-2">
            <button
              type="button"
              onClick={handleDemoStaffLogin}
              disabled={loading}
              className="w-full py-2.5 px-4 bg-[#C68A2E] hover:bg-[#b07824] text-white font-medium rounded text-xs flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer"
            >
              <Stethoscope className="w-4 h-4" />
              <span>Quick Login: Sister Boitumelo Modise (Triage Staff)</span>
            </button>
            <p className="text-[10px] text-gray-500 text-center mt-1">
              One-click instant login for nurse caseworkers & triage team
            </p>
          </div>

          <div className="relative flex py-1 items-center">
            <div className="flex-grow border-t border-gray-200"></div>
            <span className="flex-shrink mx-3 text-gray-400 text-[11px] uppercase tracking-wider font-semibold">Or Email Credentials</span>
            <div className="flex-grow border-t border-gray-200"></div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-3">
            {mode === 'register' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-[#16324F] mb-1">Full Name / Alias</label>
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    required
                    placeholder="e.g. Sister Boitumelo / Kealeboga"
                    className="w-full text-xs px-3 py-2 border border-gray-300 rounded focus:outline-hidden focus:border-[#16324F]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#16324F] mb-1">Account Role</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as any)}
                    className="w-full text-xs px-3 py-2 border border-gray-300 rounded bg-white focus:outline-hidden focus:border-[#16324F]"
                  >
                    <option value="staff">Clinical Staff / Nurse Counselor</option>
                    <option value="client">Client (Registered)</option>
                  </select>
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#16324F] mb-1">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="user@tebelopele.org.bw"
                  className="w-full text-xs pl-9 pr-3 py-2 border border-gray-300 rounded focus:outline-hidden focus:border-[#16324F]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#16324F] mb-1">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                  className="w-full text-xs pl-9 pr-3 py-2 border border-gray-300 rounded focus:outline-hidden focus:border-[#16324F]"
                />
              </div>
            </div>

            <div className="pt-2 flex gap-2">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 py-2 bg-[#16324F] hover:bg-[#1f4268] text-white font-medium rounded text-xs transition-colors cursor-pointer"
              >
                {loading ? 'Authenticating...' : mode === 'signin' ? 'Sign In' : 'Create Account'}
              </button>
              
              {!user?.isAnonymous && (
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    onClose();
                  }}
                  className="px-3 py-2 border border-gray-300 hover:bg-gray-100 text-gray-700 font-medium rounded text-xs transition-colors cursor-pointer"
                >
                  Sign Out
                </button>
              )}
            </div>
          </form>

          {/* Toggle mode */}
          <div className="pt-2 text-center text-xs text-gray-600">
            {mode === 'signin' ? (
              <span>
                Need a new verified account?{' '}
                <button
                  type="button"
                  onClick={() => setMode('register')}
                  className="font-semibold text-[#16324F] underline cursor-pointer"
                >
                  Register here
                </button>
              </span>
            ) : (
              <span>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => setMode('signin')}
                  className="font-semibold text-[#16324F] underline cursor-pointer"
                >
                  Sign In
                </button>
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
