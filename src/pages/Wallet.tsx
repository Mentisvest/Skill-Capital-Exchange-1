import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { ApiInvestment, AuthUser } from '../api';
import AnimatedCounter from '../components/AnimatedCounter';

interface WalletProps {
  investments: ApiInvestment[];
  auth: AuthUser | null;
  onSignUp: () => void;
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function FadeUp({ children, delay = 0, className = '' }: { children: React.ReactNode; delay?: number; className?: string }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });
  return (
    <motion.div ref={ref} initial={{ opacity: 0, y: 20 }} animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }} className={className}>
      {children}
    </motion.div>
  );
}

function InvestmentCard({ inv, index }: { inv: ApiInvestment; index: number }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-30px' });
  const multiplier = parseFloat(inv.riskMultiplier);
  return (
    <motion.div ref={ref} initial={{ opacity: 0, y: 16 }} animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: index * 0.06, ease: [0.22, 1, 0.36, 1] }}
      className="rounded-2xl border border-[#1a3654]/8 bg-white/55 p-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4 hover:bg-white/75 transition-colors"
      style={{ backdropFilter: 'blur(8px)' }}
    >
      <div className="flex items-start gap-4">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center font-serif text-base font-bold text-white flex-shrink-0" style={{ backgroundColor: '#1a3654' }}>
          {inv.projectName[0]}
        </div>
        <div>
          <h3 className="font-serif text-lg text-[#1a3654] leading-tight">{inv.projectName}</h3>
          <p className="font-syne text-xs text-[#1a3654]/40 mt-0.5">{inv.skillRequired}</p>
          <div className="flex flex-wrap items-center gap-2 mt-3">
            {[`$${inv.hourlyRate}/hr`, `${inv.hoursInvested}h`, `${multiplier}x risk`].map(tag => (
              <span key={tag} className="text-[10px] font-syne rounded-full px-2.5 py-1 border border-[#1a3654]/10 text-[#1a3654]/50">{tag}</span>
            ))}
            <span className="text-[10px] font-syne text-[#1a3654]/25 ml-1">{formatDate(inv.investedAt)}</span>
          </div>
        </div>
      </div>
      <div className="text-right flex-shrink-0">
        <p className="font-serif text-4xl text-[#1a3654]">{inv.tokensEarned.toLocaleString()}</p>
        <p className="text-[9px] font-syne text-[#1a3654]/30 uppercase tracking-widest mt-1">Skill Tokens</p>
        <p className="text-[10px] font-syne text-[#4A8EC2] mt-1.5">≈ ${(inv.hourlyRate * inv.hoursInvested).toLocaleString()} market value</p>
      </div>
    </motion.div>
  );
}

export default function Wallet({ investments, auth, onSignUp }: WalletProps) {
  if (!auth) {
    return (
      <div className="min-h-screen flex items-center justify-center py-20" style={{ backgroundColor: '#C8DCF0' }}>
        <div className="text-center max-w-sm px-5">
          <p className="font-serif text-4xl text-[#1a3654]/20 mb-3">Your Wallet</p>
          <p className="font-syne text-xs text-[#1a3654]/35 mb-6">Sign in to view your Skill Token portfolio and investment history.</p>
          <button onClick={onSignUp} className="px-7 py-3.5 rounded-xl font-syne font-700 text-sm text-white" style={{ backgroundColor: '#1a3654' }}>
            Sign In
          </button>
        </div>
      </div>
    );
  }

  const totalTokens = investments.reduce((s, inv) => s + inv.tokensEarned, 0);
  const totalHours = investments.reduce((s, inv) => s + inv.hoursInvested, 0);
  const totalMarketValue = investments.reduce((s, inv) => s + inv.hourlyRate * inv.hoursInvested, 0);
  const avgMultiplier = investments.length > 0
    ? investments.reduce((s, inv) => s + parseFloat(inv.riskMultiplier), 0) / investments.length
    : 0;
  const projectCount = new Set(investments.map(i => i.projectId)).size;

  return (
    <div className="min-h-screen py-16" style={{ backgroundColor: '#C8DCF0' }}>
      <div className="max-w-4xl mx-auto px-5 sm:px-8">

        <FadeUp>
          <p className="text-[#4A8EC2] font-syne text-[10px] uppercase tracking-[0.22em] mb-4">Investor Profile</p>
          <h1 className="font-serif text-5xl text-[#1a3654] mb-1">{auth.name}</h1>
          <div className="flex items-center gap-2 mb-10">
            <p className="font-syne text-xs text-[#1a3654]/35">{auth.email}</p>
            <span className="text-[9px] font-syne uppercase tracking-widest px-2 py-0.5 rounded-full capitalize" style={{ backgroundColor: 'rgba(74,142,194,0.12)', color: '#4A8EC2' }}>{auth.role}</span>
          </div>
        </FadeUp>

        <FadeUp delay={0.1}>
          <div className="rounded-2xl mb-4 py-10 text-center relative overflow-hidden" style={{ backgroundColor: '#1a3654' }}>
            <div className="absolute inset-0 opacity-5" style={{ background: 'radial-gradient(circle at 30% 50%, #4A8EC2 0%, transparent 60%)' }} />
            <p className="text-[#4A8EC2] font-syne text-[10px] uppercase tracking-[0.22em] mb-4 relative z-10">Total Earned Tokens</p>
            <p className="font-serif text-7xl text-white relative z-10"><AnimatedCounter value={totalTokens} /></p>
            <p className="text-white/25 font-syne text-xs mt-3 relative z-10">
              {totalTokens === 0 ? 'Invest your skills to start earning' : `≈ $${totalMarketValue.toLocaleString()} contributed market value`}
            </p>
          </div>
        </FadeUp>

        <FadeUp delay={0.15}>
          <div className="grid grid-cols-3 gap-3 mb-12">
            {[
              { label: 'Projects Backed', value: projectCount.toString() },
              { label: 'Hours Invested', value: `${totalHours}h` },
              { label: 'Avg Multiplier', value: avgMultiplier > 0 ? `${avgMultiplier.toFixed(1)}x` : '—' },
            ].map(({ label, value }) => (
              <div key={label} className="rounded-2xl border border-[#1a3654]/8 bg-white/50 py-6 text-center" style={{ backdropFilter: 'blur(6px)' }}>
                <p className="font-serif text-3xl text-[#1a3654]">{value}</p>
                <p className="text-[9px] font-syne text-[#1a3654]/30 uppercase tracking-widest mt-1.5">{label}</p>
              </div>
            ))}
          </div>
        </FadeUp>

        <FadeUp delay={0.2}>
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-serif text-2xl text-[#1a3654]">Investment History</h2>
            {investments.length > 0 && (
              <span className="text-[10px] font-syne text-[#1a3654]/30 uppercase tracking-widest">
                {investments.length} investment{investments.length !== 1 ? 's' : ''}
              </span>
            )}
          </div>
        </FadeUp>

        {investments.length === 0 ? (
          <FadeUp delay={0.25}>
            <div className="rounded-2xl border border-[#1a3654]/8 bg-white/40 py-20 text-center">
              <p className="font-serif text-3xl text-[#1a3654]/18 mb-3">No investments yet</p>
              <p className="font-syne text-xs text-[#1a3654]/30">Head to the Marketplace to find startups that need your skills.</p>
            </div>
          </FadeUp>
        ) : (
          <div className="space-y-3">
            {investments.map((inv, i) => <InvestmentCard key={inv.id} inv={inv} index={i} />)}
          </div>
        )}

        <FadeUp delay={0.1} className="mt-10">
          <div className="rounded-2xl border border-[#1a3654]/8 p-6 bg-white/35">
            <h3 className="font-serif text-xl text-[#1a3654] mb-3">What are Skill Tokens?</h3>
            <p className="font-syne text-xs text-[#1a3654]/45 leading-relaxed">
              Skill Tokens represent your vested stake in the projects you contribute to. Each token is calculated from your market rate, hours invested, and the risk multiplier you negotiate. Token price starts at $0.10 and rises as more skills are invested — early investors get the best rate.
            </p>
            <div className="mt-5 grid grid-cols-3 gap-3">
              {[
                { label: 'Calculated by', value: 'Rate × Hours × Risk' },
                { label: 'Converts to', value: 'Equity or Revenue' },
                { label: 'Base Price', value: '$0.10 / token' },
              ].map(({ label, value }) => (
                <div key={label} className="rounded-xl border border-[#1a3654]/8 p-3 bg-white/50 text-center">
                  <p className="text-[9px] font-syne text-[#1a3654]/30 uppercase tracking-widest mb-1">{label}</p>
                  <p className="text-[10px] font-syne font-700 text-[#1a3654]">{value}</p>
                </div>
              ))}
            </div>
          </div>
        </FadeUp>
      </div>
    </div>
  );
}
