import { useEffect, useState, useRef } from 'react';
import { useLocation } from 'wouter';
import { motion, useInView, AnimatePresence } from 'framer-motion';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { projects as projectsApi, investments as investmentsApi, ApiProject, AuthUser } from '../api';
import InvestModal from '../components/InvestModal';
import AnimatedCounter from '../components/AnimatedCounter';

interface ProjectDetailProps {
  id: string;
  auth: AuthUser | null;
  onSignUp: () => void;
  requirePortfolio: (onReady: () => void) => void;
  onInvestmentMade: () => void;
}

const STAGE_STYLES: Record<string, { color: string; bg: string }> = {
  Ideation: { color: '#2563EB', bg: 'rgba(37,99,235,0.1)' },
  MVP: { color: '#059669', bg: 'rgba(5,150,105,0.1)' },
  Growth: { color: '#7C3AED', bg: 'rgba(124,58,237,0.1)' },
  Scale: { color: '#D97706', bg: 'rgba(217,119,6,0.1)' },
};

function buildPriceChart(project: ApiProject) {
  const filled = project.totalTokenPool - project.tokensRemaining;
  const steps = 8;
  return Array.from({ length: steps + 1 }, (_, i) => {
    const ratio = i / steps;
    const tokens = Math.round(ratio * project.totalTokenPool);
    const price = 0.10 * (1 + ratio);
    const isNow = Math.abs(tokens - filled) < project.totalTokenPool / steps / 2;
    return { tokens: `${Math.round(tokens / 1000)}k`, price: parseFloat(price.toFixed(3)), isNow };
  });
}

export default function ProjectDetail({ id, auth, onSignUp, requirePortfolio, onInvestmentMade }: ProjectDetailProps) {
  const [project, setProject] = useState<ApiProject | null>(null);
  const [loading, setLoading] = useState(true);
  const [investModal, setInvestModal] = useState(false);
  const [success, setSuccess] = useState(false);
  const [, navigate] = useLocation();
  const chartRef = useRef(null);
  const chartInView = useInView(chartRef, { once: true, margin: '-60px' });

  useEffect(() => {
    setLoading(true);
    projectsApi.get(id).then(setProject).catch(() => navigate('/')).finally(() => setLoading(false));
  }, [id]);

  async function handleInvestConfirm(data: { hourlyRate: number; hoursInvested: number; riskMultiplier: number; tokensEarned: number }) {
    if (!project) return;
    try {
      await investmentsApi.create({ projectId: project.id, ...data });
      const updated = await projectsApi.get(project.id);
      setProject(updated);
      setInvestModal(false);
      setSuccess(true);
      onInvestmentMade();
      setTimeout(() => setSuccess(false), 5000);
    } catch (err: any) {
      alert(err.message || 'Investment failed');
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#C8DCF0' }}>
        <div className="w-8 h-8 rounded-full border-2 border-[#1a3654]/20 border-t-[#1a3654]/60 animate-spin" />
      </div>
    );
  }

  if (!project) return null;

  const filled = project.totalTokenPool - project.tokensRemaining;
  const filledPct = project.totalTokenPool > 0 ? (filled / project.totalTokenPool) * 100 : 0;
  const s = STAGE_STYLES[project.stage] || STAGE_STYLES.Ideation;
  const currentPrice = parseFloat(project.tokenPrice);
  const priceData = buildPriceChart(project);
  const daysAgo = Math.floor((Date.now() - new Date(project.createdAt).getTime()) / 86400000);

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#C8DCF0' }}>
      <div className="max-w-5xl mx-auto px-5 sm:px-8 py-10">

        {/* Back */}
        <motion.button
          initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-[10px] font-syne uppercase tracking-widest text-[#1a3654]/35 hover:text-[#1a3654]/70 transition-colors mb-8"
        >
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Marketplace
        </motion.button>

        <AnimatePresence>
          {success && (
            <motion.div
              initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}
              className="mb-6 rounded-xl px-5 py-3.5 flex items-center gap-3 text-white shadow-lg"
              style={{ backgroundColor: '#1a3654' }}
            >
              <svg className="w-4 h-4 text-[#4A8EC2]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="font-syne text-xs">Investment confirmed. Tokens have been added to your wallet.</p>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

          {/* ═══ LEFT: Main info ═══ */}
          <div className="lg:col-span-2 space-y-4">

            {/* Header card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="rounded-2xl border border-[#1a3654]/8 bg-white/55 p-8"
              style={{ backdropFilter: 'blur(8px)' }}
            >
              <div className="flex items-start justify-between mb-6">
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center font-serif text-xl font-bold text-white"
                  style={{ backgroundColor: '#1a3654' }}
                >
                  {project.name[0]}
                </div>
                <span
                  className="text-[9px] font-syne font-800 uppercase tracking-widest px-2.5 py-1 rounded-full"
                  style={{ backgroundColor: s.bg, color: s.color }}
                >
                  {project.stage}
                </span>
              </div>
              <h1 className="font-serif text-4xl text-[#1a3654] leading-tight mb-2">{project.name}</h1>
              <p className="font-syne text-xs text-[#1a3654]/45 leading-relaxed mb-6">{project.mission}</p>
              <div className="flex flex-wrap gap-3">
                <span className="text-[10px] font-syne font-700 text-[#4A8EC2] bg-[#4A8EC2]/10 px-3 py-1.5 rounded-full">{project.skillRequired}</span>
                <span className="text-[10px] font-syne text-[#1a3654]/35 border border-[#1a3654]/10 px-3 py-1.5 rounded-full">{project.estimatedHours}h estimated</span>
                <span className="text-[10px] font-syne text-[#1a3654]/35 border border-[#1a3654]/10 px-3 py-1.5 rounded-full">
                  {daysAgo === 0 ? 'Posted today' : `${daysAgo}d ago`}
                </span>
                {project.investmentCount !== undefined && project.investmentCount > 0 && (
                  <span className="text-[10px] font-syne text-[#1a3654]/35 border border-[#1a3654]/10 px-3 py-1.5 rounded-full">
                    {project.investmentCount} investment{project.investmentCount !== 1 ? 's' : ''}
                  </span>
                )}
              </div>
            </motion.div>

            {/* About */}
            <motion.div
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="rounded-2xl border border-[#1a3654]/8 bg-white/55 p-8"
              style={{ backdropFilter: 'blur(8px)' }}
            >
              <h2 className="font-serif text-2xl text-[#1a3654] mb-4">About the Project</h2>
              <p className="font-syne text-sm text-[#1a3654]/55 leading-relaxed">
                {project.description || project.mission}
              </p>
            </motion.div>

            {/* Team */}
            {project.teamMembers && project.teamMembers.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
                className="rounded-2xl border border-[#1a3654]/8 bg-white/55 p-8"
                style={{ backdropFilter: 'blur(8px)' }}
              >
                <h2 className="font-serif text-2xl text-[#1a3654] mb-5">Team</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {project.teamMembers.map((member, i) => (
                    <div key={i} className="flex items-center gap-3 rounded-xl border border-[#1a3654]/8 p-3.5 bg-white/40">
                      <div className="w-9 h-9 rounded-full flex items-center justify-center text-white font-syne font-700 text-xs flex-shrink-0" style={{ backgroundColor: '#1a3654' }}>
                        {member.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                      </div>
                      <div>
                        <p className="font-syne font-700 text-xs text-[#1a3654]">{member.name}</p>
                        <p className="text-[10px] font-syne text-[#1a3654]/35 mt-0.5">{member.role}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Token Price Chart */}
            <motion.div
              ref={chartRef}
              initial={{ opacity: 0, y: 20 }} animate={chartInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="rounded-2xl border border-[#1a3654]/8 bg-white/55 p-8"
              style={{ backdropFilter: 'blur(8px)' }}
            >
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h2 className="font-serif text-2xl text-[#1a3654]">Token Price Curve</h2>
                  <p className="font-syne text-xs text-[#1a3654]/35 mt-1">Price increases as more tokens are invested</p>
                </div>
                <div className="text-right">
                  <p className="font-serif text-3xl text-[#4A8EC2]">${currentPrice.toFixed(3)}</p>
                  <p className="text-[9px] font-syne text-[#1a3654]/30 uppercase tracking-widest mt-0.5">current price</p>
                </div>
              </div>
              {chartInView && (
                <ResponsiveContainer width="100%" height={180}>
                  <AreaChart data={priceData} margin={{ top: 4, right: 4, bottom: 4, left: 0 }}>
                    <defs>
                      <linearGradient id="priceFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#4A8EC2" stopOpacity={0.2} />
                        <stop offset="95%" stopColor="#4A8EC2" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(26,54,84,0.06)" vertical={false} />
                    <XAxis dataKey="tokens" tick={{ fontFamily: 'Syne', fontSize: 9, fill: 'rgba(26,54,84,0.3)' }} axisLine={false} tickLine={false} label={{ value: 'Tokens Sold', position: 'insideBottom', offset: -2, fontFamily: 'Syne', fontSize: 9, fill: 'rgba(26,54,84,0.3)' }} />
                    <YAxis tickFormatter={(v) => `$${v}`} tick={{ fontFamily: 'Syne', fontSize: 9, fill: 'rgba(26,54,84,0.3)' }} axisLine={false} tickLine={false} domain={[0.09, 0.22]} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#1a3654', border: 'none', borderRadius: '12px', fontFamily: 'Syne', fontSize: '11px', color: 'white' }}
                      itemStyle={{ color: '#4A8EC2' }}
                      formatter={(v: any) => [`$${Number(v).toFixed(3)}`, 'Price']}
                    />
                    <Area type="monotone" dataKey="price" stroke="#4A8EC2" strokeWidth={2} fill="url(#priceFill)" dot={false} />
                  </AreaChart>
                </ResponsiveContainer>
              )}
              <div className="flex items-center justify-between mt-4 pt-4 border-t border-[#1a3654]/6">
                <div className="text-center">
                  <p className="font-serif text-xl text-[#1a3654]">$0.10</p>
                  <p className="text-[9px] font-syne text-[#1a3654]/30 mt-0.5">base price</p>
                </div>
                <div className="flex-1 mx-4 h-0.5 bg-[#1a3654]/8 relative overflow-hidden rounded-full">
                  <motion.div
                    initial={{ width: 0 }} animate={{ width: `${filledPct}%` }}
                    transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
                    className="absolute inset-y-0 left-0 rounded-full"
                    style={{ backgroundColor: '#4A8EC2' }}
                  />
                </div>
                <div className="text-center">
                  <p className="font-serif text-xl text-[#4A8EC2]">$0.20</p>
                  <p className="text-[9px] font-syne text-[#1a3654]/30 mt-0.5">at 100%</p>
                </div>
              </div>
            </motion.div>
          </div>

          {/* ═══ RIGHT: Invest panel ═══ */}
          <div className="space-y-4">

            {/* Token pool card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="rounded-2xl border border-[#1a3654]/8 bg-white/55 p-6 sticky top-20"
              style={{ backdropFilter: 'blur(8px)' }}
            >
              <p className="text-[9px] font-syne uppercase tracking-widest text-[#1a3654]/30 mb-4">Token Pool</p>

              <div className="text-center mb-5">
                <p className="font-serif text-5xl text-[#1a3654]">
                  <AnimatedCounter value={project.tokensRemaining} />
                </p>
                <p className="text-[10px] font-syne text-[#1a3654]/30 uppercase tracking-widest mt-1.5">tokens remaining</p>
              </div>

              <div className="h-0.5 rounded-full overflow-hidden bg-[#1a3654]/8 mb-2">
                <motion.div
                  initial={{ width: 0 }} animate={{ width: `${filledPct}%` }}
                  transition={{ duration: 1, ease: [0.22, 1, 0.36, 1], delay: 0.3 }}
                  className="h-full rounded-full"
                  style={{ backgroundColor: '#4A8EC2' }}
                />
              </div>
              <div className="flex justify-between text-[9px] font-syne text-[#1a3654]/25 mb-5">
                <span>{Math.round(filledPct)}% filled</span>
                <span>{project.totalTokenPool.toLocaleString()} total</span>
              </div>

              <div className="space-y-2.5 mb-6">
                {[
                  { label: 'Hours Available', value: `${project.hoursRemaining}h` },
                  { label: 'Token Price', value: `$${currentPrice.toFixed(3)}` },
                  { label: 'Skill', value: project.skillRequired },
                ].map(({ label, value }) => (
                  <div key={label} className="flex justify-between items-center py-1.5 border-b border-[#1a3654]/5">
                    <span className="text-[10px] font-syne text-[#1a3654]/30 uppercase tracking-widest">{label}</span>
                    <span className="text-[11px] font-syne font-700 text-[#1a3654] text-right max-w-[55%] leading-tight">{value}</span>
                  </div>
                ))}
              </div>

              {project.tokensRemaining === 0 ? (
                <div className="text-center py-3">
                  <p className="text-[10px] font-syne text-[#1a3654]/30 uppercase tracking-widest">Pool fully invested</p>
                </div>
              ) : !auth ? (
                <button
                  onClick={onSignUp}
                  className="w-full py-3.5 rounded-xl font-syne font-700 text-xs tracking-widest uppercase text-white"
                  style={{ backgroundColor: '#1a3654' }}
                >
                  Sign Up to Invest
                </button>
              ) : (
                <motion.button
                  whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.97 }}
                  onClick={() => requirePortfolio(() => setInvestModal(true))}
                  className="w-full py-3.5 rounded-xl font-syne font-700 text-xs tracking-widest uppercase text-white"
                  style={{ backgroundColor: '#1a3654' }}
                >
                  Invest My Skills
                </motion.button>
              )}
            </motion.div>

          </div>
        </div>
      </div>

      {investModal && project && (
        <InvestModal project={project} onClose={() => setInvestModal(false)} onConfirm={handleInvestConfirm} />
      )}
    </div>
  );
}
