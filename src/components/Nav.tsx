import { useState } from 'react';
import { Link, useRoute } from 'wouter';
import logo from '@assets/Untitled_design-2_1776688854972.png';
import { AuthUser } from '../api';

interface NavProps {
  base: string;
  auth: AuthUser | null;
  onSignUp: () => void;
  onSignIn: () => void;
  onSignOut: () => void;
}

export default function Nav({ base, auth, onSignUp, onSignIn, onSignOut }: NavProps) {
  const [onMarket] = useRoute('/');
  const [onDashboard] = useRoute('/dashboard');
  const [onWallet] = useRoute('/wallet');
  const [menuOpen, setMenuOpen] = useState(false);

  const linkCls = (active: boolean) =>
    `text-xs font-syne font-600 tracking-[0.12em] uppercase transition-colors ${
      active ? 'text-[#1a3654]' : 'text-[#1a3654]/40 hover:text-[#1a3654]/80'
    }`;

  const initials = auth ? auth.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() : '';

  return (
    <nav className="sticky top-0 z-40 border-b border-[#1a3654]/8" style={{ backgroundColor: 'rgba(200,220,240,0.96)', backdropFilter: 'blur(12px)' }}>
      <div className="max-w-6xl mx-auto px-5 sm:px-8 h-14 flex items-center justify-between gap-8">
        <Link href={`${base}/`}>
          <img src={logo} alt="Mentisvest" className="h-7 w-auto rounded-lg cursor-pointer opacity-95 hover:opacity-100 transition-opacity" />
        </Link>

        <div className="hidden sm:flex items-center gap-7">
          <Link href={`${base}/`}><span className={linkCls(onMarket)}>Marketplace</span></Link>
          <Link href={`${base}/dashboard`}><span className={linkCls(onDashboard)}>Post a Project</span></Link>
          <Link href={`${base}/wallet`}><span className={linkCls(onWallet)}>Wallet</span></Link>
        </div>

        <div className="flex items-center gap-2.5">
          {auth ? (
            <div className="relative">
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="flex items-center gap-2.5 rounded-xl border border-[#1a3654]/10 bg-white/50 px-3 py-1.5 hover:bg-white/80 transition-all"
              >
                <div className="w-6 h-6 rounded-full flex items-center justify-center text-white font-syne font-700 text-[10px]" style={{ backgroundColor: '#1a3654' }}>
                  {initials}
                </div>
                <div className="hidden sm:block">
                  <p className="text-xs font-syne font-600 text-[#1a3654] max-w-[90px] truncate leading-none">{auth.name}</p>
                  <p className="text-[9px] font-syne text-[#1a3654]/30 capitalize mt-0.5">{auth.role}</p>
                </div>
                <svg className={`w-3 h-3 text-[#1a3654]/40 transition-transform ${menuOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              {menuOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                  <div className="absolute right-0 top-full mt-2 w-52 rounded-2xl border border-[#1a3654]/8 shadow-xl overflow-hidden z-20" style={{ backgroundColor: '#EAF2FA' }}>
                    <div className="px-4 py-3 border-b border-[#1a3654]/8">
                      <p className="text-xs font-syne font-700 text-[#1a3654]">{auth.name}</p>
                      <p className="text-[10px] font-syne text-[#1a3654]/35 mt-0.5 truncate">{auth.email}</p>
                      <span className="inline-block mt-1.5 text-[9px] font-syne uppercase tracking-widest px-2 py-0.5 rounded-full capitalize" style={{ backgroundColor: 'rgba(74,142,194,0.12)', color: '#4A8EC2' }}>{auth.role}</span>
                    </div>
                    <Link href={`${base}/wallet`}><div onClick={() => setMenuOpen(false)} className="flex items-center gap-2.5 px-4 py-3 text-xs font-syne font-600 text-[#1a3654]/70 hover:bg-[#1a3654]/5 transition-colors cursor-pointer">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg>
                      My Wallet
                    </div></Link>
                    <Link href={`${base}/dashboard`}><div onClick={() => setMenuOpen(false)} className="flex items-center gap-2.5 px-4 py-3 text-xs font-syne font-600 text-[#1a3654]/70 hover:bg-[#1a3654]/5 transition-colors cursor-pointer">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                      Post a Project
                    </div></Link>
                    <div className="border-t border-[#1a3654]/8">
                      <button onClick={() => { onSignOut(); setMenuOpen(false); }} className="w-full flex items-center gap-2.5 px-4 py-3 text-xs font-syne font-600 text-red-400 hover:bg-red-50 transition-colors">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                        Sign Out
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          ) : (
            <>
              <button onClick={onSignIn} className="text-xs font-syne font-600 tracking-wide text-[#1a3654]/50 hover:text-[#1a3654] transition-colors px-3 py-1.5 hidden sm:block">Sign In</button>
              <button onClick={onSignUp} className="text-xs font-syne font-700 tracking-wide text-white rounded-xl px-4 py-2 transition-all hover:opacity-85 active:scale-95" style={{ backgroundColor: '#1a3654' }}>Sign Up</button>
            </>
          )}
        </div>
      </div>

      <div className="sm:hidden flex border-t border-[#1a3654]/8">
        {[{ label: 'Market', path: '/', active: onMarket }, { label: 'Post', path: '/dashboard', active: onDashboard }, { label: 'Wallet', path: '/wallet', active: onWallet }].map(({ label, path, active }) => (
          <Link key={path} href={`${base}${path}`} className="flex-1">
            <div className={`text-center py-2 text-[10px] font-syne font-700 uppercase tracking-widest transition-colors ${active ? 'text-[#1a3654] bg-[#1a3654]/5' : 'text-[#1a3654]/35'}`}>{label}</div>
          </Link>
        ))}
      </div>
    </nav>
  );
}
