import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { auth, AuthUser } from '../api';
import logo from '@assets/Untitled_design-2_1776688854972.png';

interface AuthModalProps {
  mode: 'signup' | 'signin';
  onClose: () => void;
  onAuth: (user: AuthUser) => void;
}

const inputCls = 'w-full rounded-xl border border-[#1a3654]/10 bg-white/70 px-4 py-3 font-syne text-sm text-[#1a3654] placeholder-[#1a3654]/25 focus:outline-none focus:ring-1 focus:ring-[#1a3654]/30 transition-all';

export default function AuthModal({ mode: initialMode, onClose, onAuth }: AuthModalProps) {
  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'investor' | 'founder'>('investor');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      let user: AuthUser;
      if (mode === 'signup') {
        if (!name.trim()) { setError('Name is required'); setLoading(false); return; }
        user = await auth.register({ email, password, name, role });
      } else {
        user = await auth.login({ email, password });
      }
      onAuth(user);
    } catch (err: any) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(15,28,52,0.7)', backdropFilter: 'blur(6px)' }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 16 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full max-w-sm rounded-2xl bg-[#C8DCF0] p-8"
        style={{ boxShadow: '0 24px 64px rgba(15,28,52,0.35)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-5 right-5 w-7 h-7 flex items-center justify-center rounded-full text-[#1a3654]/30 hover:text-[#1a3654]/60 hover:bg-[#1a3654]/8 transition-all"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <img src={logo} alt="Mentisvest" className="h-8 w-auto rounded-lg mb-5" />
        <h2 className="font-serif text-3xl text-[#1a3654] mb-6">
          {mode === 'signup' ? 'Create Account' : 'Welcome Back'}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === 'signup' && (
            <>
              <input type="text" placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} className={inputCls} required />
              <div>
                <p className="text-[10px] font-syne uppercase tracking-widest text-[#1a3654]/35 mb-2">I am joining as</p>
                <div className="grid grid-cols-2 gap-2">
                  {(['investor', 'founder'] as const).map((r) => (
                    <button
                      key={r} type="button" onClick={() => setRole(r)}
                      className="rounded-xl border py-3 text-center transition-all"
                      style={role === r
                        ? { backgroundColor: '#1a3654', borderColor: '#1a3654', color: 'white' }
                        : { borderColor: 'rgba(26,54,84,0.12)', color: 'rgba(26,54,84,0.4)', backgroundColor: 'rgba(255,255,255,0.5)' }
                      }
                    >
                      <p className="font-syne font-700 text-xs capitalize">{r}</p>
                      <p className="text-[9px] mt-0.5 opacity-60">{r === 'investor' ? 'Invest your skills' : 'Post your project'}</p>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          <input type="email" placeholder="Email address" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} required />
          <input type="password" placeholder="Password (min. 6 chars)" value={password} onChange={(e) => setPassword(e.target.value)} className={inputCls} required minLength={6} />

          <AnimatePresence>
            {error && (
              <motion.p
                initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                className="text-red-500 text-xs font-syne overflow-hidden"
              >
                {error}
              </motion.p>
            )}
          </AnimatePresence>

          <motion.button
            type="submit" disabled={loading} whileTap={{ scale: 0.97 }}
            className="w-full py-3.5 rounded-xl font-syne font-700 text-xs tracking-widest uppercase text-white disabled:opacity-50 transition-all"
            style={{ backgroundColor: '#1a3654' }}
          >
            {loading ? 'Please wait…' : mode === 'signup' ? 'Create Account' : 'Sign In'}
          </motion.button>
        </form>

        <p className="mt-5 text-center text-[11px] font-syne text-[#1a3654]/40">
          {mode === 'signup' ? 'Already have an account?' : 'New to Mentisvest?'}{' '}
          <button onClick={() => { setMode(mode === 'signup' ? 'signin' : 'signup'); setError(''); }} className="text-[#4A8EC2] hover:underline underline-offset-2">
            {mode === 'signup' ? 'Sign in' : 'Create account'}
          </button>
        </p>
      </motion.div>
    </div>
  );
}
