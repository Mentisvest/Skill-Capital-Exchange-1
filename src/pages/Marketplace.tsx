import { useState, useMemo, useRef } from 'react';
import { motion, useInView, AnimatePresence } from 'framer-motion';
import { useLocation } from 'wouter';
import { ApiProject, AuthUser, investments as investmentsApi } from '../api';
import InvestModal from '../components/InvestModal';
import AnimatedCounter from '../components/AnimatedCounter';
import heroImg from '@assets/hero_network.png';

interface MarketplaceProps {
  projects: ApiProject[];
  onProjectsChange: () => void;
  onSignUp: () => void;
  auth: AuthUser | null;
  requirePortfolio: (onReady: () => void) => void;
}

const STAGE_STYLES: Record<string, { color: string; bg: string }> = {
  Ideation: { color: '#2563EB', bg: 'rgba(37,99,235,0.1)' },
  MVP:      { color: '#059669', bg: 'rgba(5,150,105,0.1)' },
  Growth:   { color: '#7C3AED', bg: 'rgba(124,58,237,0.1)' },
  Scale:    { color: '#D97706', bg: 'rgba(217,119,6,0.1)'  },
};

const ALL_SKILLS = ['All Skills','Full-Stack Development','Frontend Development','Backend Development','Mobile Development','Machine Learning Engineering','Data Science','Smart Contract Development','Product Design (UX/UI)','Brand Design','Growth Marketing','Content Strategy','Business Development'];
const ALL_STAGES = ['All Stages','Ideation','MVP','Growth','Scale'];

function FadeUp({ children, delay = 0, className = '' }: { children: React.ReactNode; delay?: number; className?: string }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });
  return (
    <motion.div ref={ref} initial={{ opacity: 0, y: 24 }} animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }} className={className}>
      {children}
    </motion.div>
  );
}

export default function Marketplace({ projects, onProjectsChange, onSignUp, auth, requirePortfolio }: MarketplaceProps) {
  const [selectedProject, setSelectedProject] = useState<ApiProject | null>(null);
  const [successProject, setSuccessProject] = useState<string | null>(null);
  const [skillFilter, setSkillFilter] = useState('All Skills');
  const [stageFilter, setStageFilter] = useState('All Stages');
  const [search, setSearch] = useState('');
  const [, navigate] = useLocation();

  const filtered = useMemo(() => projects.filter(p => {
    const matchSkill = skillFilter === 'All Skills' || p.skillRequired === skillFilter;
    const matchStage = stageFilter === 'All Stages' || p.stage === stageFilter;
    const q = search.toLowerCase();
    const matchSearch = !q || p.name.toLowerCase().includes(q) || p.skillRequired.toLowerCase().includes(q) || p.mission.toLowerCase().includes(q);
    return matchSkill && matchStage && matchSearch;
  }), [projects, skillFilter, stageFilter, search]);

  async function handleInvestConfirm(data: { hourlyRate: number; hoursInvested: number; riskMultiplier: number; tokensEarned: number }) {
    if (!selectedProject) return;
    try {
      await investmentsApi.create({ projectId: selectedProject.id, ...data });
      setSuccessProject(selectedProject.name);
      setSelectedProject(null);
      onProjectsChange();
      setTimeout(() => setSuccessProject(null), 4000);
    } catch (err: any) {
      alert(err.message || 'Investment failed');
    }
  }

  const totalTokens = projects.reduce((s, p) => s + p.tokensRemaining, 0);
  const totalHours = projects.reduce((s, p) => s + p.hoursRemaining, 0);

  const selectCls = 'rounded-xl border border-[#1a3654]/10 bg-white/60 px-3 py-2.5 font-syne text-xs text-[#1a3654] focus:outline-none focus:ring-1 focus:ring-[#1a3654]/30 transition-all';

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#C8DCF0' }}>

      {/* ═══ HERO ═══ */}
      <div className="relative overflow-hidden" style={{ minHeight: '88vh', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${heroImg})` }} />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, rgba(15,28,52,0.55) 0%, rgba(15,28,52,0.72) 50%, rgba(15,28,52,0.97) 100%)' }} />

        <div className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 pb-20 pt-32 w-full">
          <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}
            className="font-syne text-[10px] uppercase tracking-[0.28em] text-[#4A8EC2] mb-7">
            The Skill Economy
          </motion.p>
          <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="font-serif text-white leading-[1.05] mb-7" style={{ fontSize: 'clamp(3rem, 7vw, 6rem)' }}>
            Skill is the<br />New Capital
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.35 }}
            className="font-syne text-white/45 text-base leading-relaxed max-w-md mb-12">
            Invest your expertise in startups that matter. Earn Skill Tokens — future equity in the companies you help build.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.5 }}
            className="flex flex-wrap items-center gap-5">
            {!auth && (
              <button onClick={onSignUp} className="px-7 py-3.5 rounded-xl font-syne font-700 text-sm text-[#1a3654] bg-white hover:bg-[#EAF2FA] transition-all active:scale-95 shadow-lg shadow-black/20">
                Create Free Account
              </button>
            )}
            <div className="flex items-center gap-7">
              {[
                { value: projects.length, label: 'Projects' },
                { value: totalTokens, label: 'Tokens Available', divider: true },
                { value: totalHours, label: 'Hours Open', suffix: 'h', divider: true },
              ].map(({ value, label, suffix, divider }, i) => (
                <div key={label} className="flex items-center gap-7">
                  {divider && <div className="w-px h-8 bg-white/10" />}
                  <div>
                    <p className="font-syne font-800 text-white text-lg leading-none">
                      <AnimatedCounter value={value} suffix={suffix} />
                    </p>
                    <p className="text-white/30 font-syne text-[10px] uppercase tracking-widest mt-1">{label}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-16 pointer-events-none" style={{ background: 'linear-gradient(to bottom, transparent, #C8DCF0)' }} />
      </div>

      {/* ═══ FILTERS ═══ */}
      <div className="sticky top-[3.5rem] sm:top-[3.25rem] z-30 border-b border-[#1a3654]/8 bg-[#C8DCF0]/95 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-3 flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#1a3654]/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input type="text" placeholder="Search projects or skills..." value={search} onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-[#1a3654]/10 bg-white/60 font-syne text-xs text-[#1a3654] placeholder-[#1a3654]/30 focus:outline-none focus:ring-1 focus:ring-[#1a3654]/30 transition-all" />
          </div>
          <select value={stageFilter} onChange={(e) => setStageFilter(e.target.value)} className={`${selectCls} sm:w-36`}>
            {ALL_STAGES.map(s => <option key={s}>{s}</option>)}
          </select>
          <select value={skillFilter} onChange={(e) => setSkillFilter(e.target.value)} className={`${selectCls} sm:w-52`}>
            {ALL_SKILLS.map(s => <option key={s}>{s}</option>)}
          </select>
        </div>
      </div>

      {/* ═══ GRID ═══ */}
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-12">
        <AnimatePresence>
          {successProject && (
            <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}
              className="mb-6 rounded-xl px-5 py-3.5 flex items-center gap-3 text-white shadow-lg" style={{ backgroundColor: '#1a3654' }}>
              <svg className="w-4 h-4 text-[#4A8EC2] flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="font-syne text-xs">Investment confirmed in <strong>{successProject}</strong>. Tokens added to wallet.</p>
            </motion.div>
          )}
        </AnimatePresence>

        {filtered.length > 0 ? (
          <>
            <p className="text-[10px] font-syne text-[#1a3654]/35 uppercase tracking-widest mb-7">
              {filtered.length} project{filtered.length !== 1 ? 's' : ''}
              {(skillFilter !== 'All Skills' || stageFilter !== 'All Stages' || search) ? ' — filtered' : ' — open for investment'}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map((project, i) => {
                const filled = project.totalTokenPool > 0 ? ((project.totalTokenPool - project.tokensRemaining) / project.totalTokenPool) * 100 : 0;
                const s = STAGE_STYLES[project.stage] || STAGE_STYLES.Ideation;
                const isFull = project.tokensRemaining === 0;
                const daysAgo = Math.floor((Date.now() - new Date(project.createdAt).getTime()) / 86400000);
                const tokenPrice = parseFloat(project.tokenPrice);

                return (
                  <FadeUp key={project.id} delay={i * 0.06}>
                    <div
                      className="rounded-2xl bg-white/60 border border-[#1a3654]/8 flex flex-col overflow-hidden group cursor-pointer h-full"
                      style={{ backdropFilter: 'blur(8px)', boxShadow: '0 2px 16px rgba(26,54,84,0.06)' }}
                      onClick={() => navigate(`/projects/${project.id}`)}
                    >
                      <div className="px-5 pt-5 pb-4">
                        <div className="flex items-start justify-between mb-4">
                          <div className="w-9 h-9 rounded-xl flex items-center justify-center font-serif text-sm font-bold text-white flex-shrink-0" style={{ backgroundColor: '#1a3654' }}>
                            {project.name[0]}
                          </div>
                          <span className="text-[9px] font-syne font-800 uppercase tracking-widest px-2.5 py-1 rounded-full" style={{ backgroundColor: s.bg, color: s.color }}>
                            {project.stage}
                          </span>
                        </div>
                        <h3 className="font-serif text-lg text-[#1a3654] leading-tight mb-1.5 group-hover:text-[#4A8EC2] transition-colors">{project.name}</h3>
                        <p className="text-xs font-syne text-[#1a3654]/40 leading-relaxed line-clamp-2">{project.mission}</p>
                      </div>

                      <div className="mx-5 h-px bg-[#1a3654]/6" />

                      <div className="px-5 py-4 space-y-3.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[9px] font-syne uppercase tracking-widest text-[#1a3654]/25">Skill Needed</span>
                          <span className="text-[11px] font-syne font-700 text-[#1a3654]">{project.skillRequired}</span>
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="text-[9px] font-syne uppercase tracking-widest text-[#1a3654]/25">Token Pool</span>
                            <span className="text-[11px] font-syne font-600 text-[#4A8EC2]">{project.tokensRemaining.toLocaleString()} left</span>
                          </div>
                          <div className="h-0.5 rounded-full overflow-hidden bg-[#1a3654]/8">
                            <motion.div initial={{ width: 0 }} animate={{ width: `${filled}%` }}
                              transition={{ duration: 1, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
                              className="h-full rounded-full" style={{ backgroundColor: '#4A8EC2' }} />
                          </div>
                          <div className="flex justify-between mt-1.5">
                            <span className="text-[9px] font-syne text-[#1a3654]/25">{project.hoursRemaining}h open</span>
                            <span className="text-[9px] font-syne text-[#4A8EC2] font-700">${tokenPrice.toFixed(3)}/token</span>
                          </div>
                        </div>
                      </div>

                      <div className="px-5 pb-5 mt-auto">
                        <motion.button
                          whileHover={{ scale: isFull ? 1 : 1.01 }} whileTap={{ scale: isFull ? 1 : 0.97 }}
                          onClick={(e) => { e.stopPropagation(); if (!isFull) requirePortfolio(() => setSelectedProject(project)); }}
                          disabled={isFull}
                          className="w-full py-2.5 rounded-xl font-syne font-700 text-[11px] tracking-widest uppercase transition-colors disabled:opacity-30 disabled:cursor-not-allowed text-white"
                          style={{ backgroundColor: '#1a3654' }}
                        >
                          {isFull ? 'Pool Full' : 'Invest My Skills'}
                        </motion.button>
                      </div>
                    </div>
                  </FadeUp>
                );
              })}
            </div>
          </>
        ) : (
          <div className="text-center py-24">
            <p className="font-serif text-3xl text-[#1a3654]/20 mb-3">No projects found</p>
            <p className="font-syne text-xs text-[#1a3654]/30 mb-6">Try adjusting your search or filters</p>
            {(skillFilter !== 'All Skills' || stageFilter !== 'All Stages' || search) && (
              <button onClick={() => { setSkillFilter('All Skills'); setStageFilter('All Stages'); setSearch(''); }}
                className="px-5 py-2.5 rounded-xl text-xs font-syne font-700 text-white" style={{ backgroundColor: '#1a3654' }}>
                Clear filters
              </button>
            )}
          </div>
        )}
      </div>

      {/* ═══ HOW IT WORKS ═══ */}
      <FadeUp>
        <div className="border-t border-[#1a3654]/8" style={{ backgroundColor: '#1a3654' }}>
          <div className="max-w-6xl mx-auto px-5 sm:px-8 py-20">
            <p className="text-[#4A8EC2] font-syne text-[10px] uppercase tracking-[0.22em] mb-4 text-center">The Model</p>
            <h2 className="font-serif text-4xl text-white text-center mb-14">How Mentisvest Works</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-10">
              {[
                { num: '01', title: 'Founders Post Projects', desc: 'Startups list the skills they need and set aside a Skill Token pool representing future equity.' },
                { num: '02', title: 'Experts Calculate Value', desc: 'Use the built-in calculator: market rate × hours × risk multiplier = your Skill Token allocation.' },
                { num: '03', title: 'Tokens Vest as Equity', desc: 'Tokens convert to real equity or revenue share when the startup reaches agreed milestones.' },
              ].map(({ num, title, desc }, i) => (
                <FadeUp key={num} delay={i * 0.12}>
                  <div className="border-t border-white/10 pt-6">
                    <p className="font-syne font-800 text-xs text-[#4A8EC2]/40 mb-5">{num}</p>
                    <h3 className="font-serif text-2xl text-white mb-3">{title}</h3>
                    <p className="font-syne text-xs text-white/35 leading-relaxed">{desc}</p>
                  </div>
                </FadeUp>
              ))}
            </div>
            {!auth && (
              <FadeUp delay={0.3}>
                <div className="mt-20 text-center">
                  <p className="font-serif text-2xl text-white/50 mb-6">Ready to invest your expertise?</p>
                  <button onClick={onSignUp} className="px-9 py-4 rounded-xl font-syne font-700 text-sm text-[#1a3654] bg-white hover:bg-[#EAF2FA] transition-all active:scale-95">
                    Get Started Free
                  </button>
                </div>
              </FadeUp>
            )}
          </div>
        </div>
      </FadeUp>

      {selectedProject && (
        <InvestModal project={selectedProject} onClose={() => setSelectedProject(null)} onConfirm={handleInvestConfirm} />
      )}
    </div>
  );
}
