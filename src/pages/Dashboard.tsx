import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { projects as projectsApi, AuthUser } from '../api';

interface DashboardProps {
  onProjectAdded: () => void;
  auth: AuthUser | null;
  onSignUp: () => void;
}

const STAGES = ['Ideation', 'MVP', 'Growth', 'Scale'] as const;
const STAGE_DESC: Record<string, string> = {
  Ideation: 'Concept phase',
  MVP: 'First version live',
  Growth: 'Live & growing',
  Scale: 'Scaling revenue',
};
const SKILL_OPTIONS = [
  'Full-Stack Development','Frontend Development','Backend Development','Mobile Development',
  'Machine Learning Engineering','Data Science','Smart Contract Development','Product Design (UX/UI)',
  'Brand Design','Growth Marketing','Content Strategy','Business Development',
  'Legal & Compliance','Finance & Accounting','Other',
];

const inputCls = 'w-full rounded-xl border border-[#1a3654]/10 bg-white/60 px-4 py-3 font-syne text-sm text-[#1a3654] focus:outline-none focus:ring-1 focus:ring-[#1a3654]/30 transition-all placeholder-[#1a3654]/25 hover:border-[#1a3654]/20 resize-none';

type StageType = 'Ideation' | 'MVP' | 'Growth' | 'Scale';

const STEPS = ['Basics', 'Description', 'Team & Tokens'];

const PERKS = [
  {
    icon: (
      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" className="w-4 h-4">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
    title: 'World-class talent',
    desc: 'Access vetted experts across 15+ skill categories who are genuinely invested in your success.',
  },
  {
    icon: (
      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" className="w-4 h-4">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    title: 'Zero upfront cost',
    desc: 'Pay in future equity or revenue share — conserve cash while building with top-tier contributors.',
  },
  {
    icon: (
      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" className="w-4 h-4">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
      </svg>
    ),
    title: 'Full transparency',
    desc: 'Token pricing is algorithmic and public — contributors know exactly what they earn.',
  },
  {
    icon: (
      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" className="w-4 h-4">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
    title: 'Move fast',
    desc: 'List in minutes. Attract contributors within days. Milestones unlock vesting automatically.',
  },
];

export default function Dashboard({ onProjectAdded, auth, onSignUp }: DashboardProps) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    name: '', stage: 'Ideation' as StageType, mission: '', description: '',
    skillRequired: '', estimatedHours: 40, totalTokenPool: 6000,
    teamMembers: [{ name: '', role: '' }],
  });
  const [submitted, setSubmitted] = useState(false);
  const [submittedName, setSubmittedName] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  function validateStep(s: number) {
    const e: Record<string, string> = {};
    if (s === 0) {
      if (!form.name.trim()) e.name = 'Required';
      if (!form.mission.trim()) e.mission = 'Required';
    }
    if (s === 1) {
      if (!form.skillRequired) e.skillRequired = 'Select a skill';
    }
    if (s === 2) {
      if (form.estimatedHours < 1) e.estimatedHours = 'Min 1';
      if (form.totalTokenPool < 100) e.totalTokenPool = 'Min 100';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleNext() {
    if (validateStep(step)) setStep(s => s + 1);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validateStep(2)) return;
    setLoading(true);
    try {
      const validTeam = form.teamMembers.filter(m => m.name.trim() && m.role.trim());
      await projectsApi.create({
        name: form.name,
        stage: form.stage,
        mission: form.mission,
        description: form.description || form.mission,
        skillRequired: form.skillRequired,
        estimatedHours: form.estimatedHours,
        totalTokenPool: form.totalTokenPool,
        teamMembers: validTeam,
      });
      setSubmittedName(form.name);
      setForm({ name: '', stage: 'Ideation', mission: '', description: '', skillRequired: '', estimatedHours: 40, totalTokenPool: 6000, teamMembers: [{ name: '', role: '' }] });
      setErrors({});
      setStep(0);
      setSubmitted(true);
      onProjectAdded();
      setTimeout(() => setSubmitted(false), 6000);
    } catch (err: any) {
      setErrors({ submit: err.message || 'Failed to create project' });
    } finally {
      setLoading(false);
    }
  }

  function updateTeamMember(i: number, field: 'name' | 'role', value: string) {
    const updated = [...form.teamMembers];
    updated[i] = { ...updated[i], [field]: value };
    setForm(f => ({ ...f, teamMembers: updated }));
  }

  const tokenPerHour = form.estimatedHours > 0 ? Math.round(form.totalTokenPool / form.estimatedHours) : 0;

  // ── Unauthenticated ──────────────────────────────────────────────────
  if (!auth) {
    return (
      <div className="min-h-screen flex flex-col lg:flex-row" style={{ backgroundColor: '#C8DCF0' }}>
        {/* Left — dark panel */}
        <div className="lg:w-[44%] flex flex-col justify-center px-10 py-20 lg:py-0 relative overflow-hidden" style={{ backgroundColor: '#1a3654', minHeight: '55vh' }}>
          <div className="absolute inset-0 pointer-events-none opacity-10" style={{ background: 'radial-gradient(circle at 80% 20%, #4A8EC2 0%, transparent 55%)' }} />
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }} className="relative z-10 max-w-sm mx-auto lg:mx-0">
            <p className="text-[#4A8EC2] font-syne text-[10px] uppercase tracking-[0.25em] mb-6">For Founders</p>
            <h1 className="font-serif text-5xl lg:text-6xl text-white leading-[1.04] mb-6">
              Build with<br />skin in the<br />game.
            </h1>
            <p className="font-syne text-sm text-white/40 leading-relaxed mb-10">
              Post your startup on Mentisvest and attract experts who invest their skills — not just their advice — for future equity.
            </p>
            <div className="space-y-5">
              {PERKS.map((p, i) => (
                <motion.div key={p.title} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + i * 0.1, duration: 0.5 }}
                  className="flex items-start gap-3.5">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 text-[#4A8EC2]" style={{ backgroundColor: 'rgba(74,142,194,0.12)' }}>
                    {p.icon}
                  </div>
                  <div>
                    <p className="font-syne font-700 text-xs text-white mb-0.5">{p.title}</p>
                    <p className="font-syne text-xs text-white/35 leading-relaxed">{p.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Right — CTA */}
        <div className="flex-1 flex items-center justify-center px-8 py-20">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="text-center max-w-xs">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6" style={{ backgroundColor: '#1a3654' }}>
              <svg fill="none" stroke="white" viewBox="0 0 24 24" className="w-7 h-7">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" />
              </svg>
            </div>
            <h2 className="font-serif text-3xl text-[#1a3654] mb-3">List your project</h2>
            <p className="font-syne text-xs text-[#1a3654]/40 leading-relaxed mb-8">
              Create a Founder account to post your startup on the marketplace and start attracting skill investors.
            </p>
            <button onClick={onSignUp} className="w-full py-4 rounded-xl font-syne font-700 text-sm text-white transition-all hover:opacity-90 active:scale-[0.98]" style={{ backgroundColor: '#1a3654' }}>
              Create Founder Account
            </button>
            <p className="font-syne text-[10px] text-[#1a3654]/30 mt-4">Free to post. No platform fees.</p>
          </motion.div>
        </div>
      </div>
    );
  }

  // ── Authenticated ────────────────────────────────────────────────────
  return (
    <div className="min-h-screen flex flex-col lg:flex-row" style={{ backgroundColor: '#C8DCF0' }}>

      {/* Left — fixed sidebar */}
      <div className="lg:w-[38%] lg:sticky lg:top-14 lg:h-[calc(100vh-3.5rem)] flex flex-col justify-between px-10 py-12 relative overflow-hidden" style={{ backgroundColor: '#1a3654' }}>
        <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(circle at 90% 10%, rgba(74,142,194,0.15) 0%, transparent 50%)' }} />

        <div className="relative z-10">
          <p className="text-[#4A8EC2] font-syne text-[10px] uppercase tracking-[0.25em] mb-8">Founder Dashboard</p>
          <h1 className="font-serif text-4xl xl:text-5xl text-white leading-[1.06] mb-5">
            Post a<br />New Project
          </h1>
          <p className="font-syne text-xs text-white/35 leading-relaxed mb-10">
            Fill in the form to list your startup on the Mentisvest marketplace. Experts invest their skills for future equity tokens.
          </p>

          {/* Step indicator */}
          <div className="space-y-2">
            {STEPS.map((s, i) => {
              const done = step > i;
              const active = step === i;
              return (
                <div key={s} className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 transition-all"
                    style={{ backgroundColor: done ? '#4A8EC2' : active ? 'white' : 'rgba(255,255,255,0.08)', border: active ? 'none' : 'none' }}>
                    {done ? (
                      <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      <span className="font-syne font-700 text-[10px]" style={{ color: active ? '#1a3654' : 'rgba(255,255,255,0.25)' }}>{i + 1}</span>
                    )}
                  </div>
                  <span className="font-syne text-xs transition-colors" style={{ color: active ? 'white' : done ? '#4A8EC2' : 'rgba(255,255,255,0.25)' }}>{s}</span>
                </div>
              );
            })}
          </div>

          {/* Valuation preview — show when relevant */}
          <AnimatePresence>
            {step === 2 && form.estimatedHours > 0 && form.totalTokenPool > 0 && (
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="mt-10 rounded-2xl p-5 border border-white/8" style={{ backgroundColor: 'rgba(255,255,255,0.05)' }}>
                <p className="text-[9px] font-syne uppercase tracking-widest text-[#4A8EC2]/60 mb-4">Pool Preview</p>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { label: 'tokens / hour', value: tokenPerHour.toLocaleString() },
                    { label: 'total pool', value: form.totalTokenPool.toLocaleString() },
                    { label: 'base price', value: '$0.10' },
                    { label: 'at 100% fill', value: '$0.20' },
                  ].map(({ label, value }) => (
                    <div key={label}>
                      <p className="font-serif text-2xl text-white">{value}</p>
                      <p className="text-[9px] font-syne text-white/25 mt-0.5">{label}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Bottom perks */}
        <div className="relative z-10 space-y-4 mt-auto pt-10">
          {PERKS.slice(0, 2).map(p => (
            <div key={p.title} className="flex items-start gap-3">
              <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 text-[#4A8EC2]" style={{ backgroundColor: 'rgba(74,142,194,0.1)' }}>
                {p.icon}
              </div>
              <div>
                <p className="font-syne font-700 text-[11px] text-white/70">{p.title}</p>
                <p className="font-syne text-[10px] text-white/25 leading-relaxed mt-0.5">{p.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right — scrollable form */}
      <div className="flex-1 px-6 sm:px-10 lg:px-14 py-14">
        <AnimatePresence>
          {submitted && (
            <motion.div
              initial={{ opacity: 0, y: -14, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -14 }}
              className="mb-8 rounded-2xl px-6 py-5 flex items-start gap-4 text-white"
              style={{ backgroundColor: '#1a3654', boxShadow: '0 8px 32px rgba(26,54,84,0.18)' }}>
              <div className="w-8 h-8 rounded-full bg-[#4A8EC2]/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                <svg className="w-4 h-4 text-[#4A8EC2]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <p className="font-syne font-700 text-sm">Project listed successfully</p>
                <p className="text-white/45 font-syne text-xs mt-0.5">
                  <span className="text-[#4A8EC2] font-700">{submittedName}</span> is now live on the marketplace.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <form onSubmit={handleSubmit} className="max-w-xl">

          <AnimatePresence mode="wait">

            {/* ── STEP 0: Basics ── */}
            {step === 0 && (
              <motion.div key="step0" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }} className="space-y-6">
                <div>
                  <h2 className="font-serif text-3xl text-[#1a3654] mb-1">Project basics</h2>
                  <p className="font-syne text-xs text-[#1a3654]/40">The essentials that attract investors to your project.</p>
                </div>

                {/* Name */}
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="text-[10px] font-syne font-700 uppercase tracking-widest text-[#1a3654]/40">Project Name</label>
                    {errors.name && <span className="text-[10px] text-red-400">{errors.name}</span>}
                  </div>
                  <input type="text" value={form.name} onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))}
                    className={inputCls} placeholder="e.g. HealthSync AI" />
                </div>

                {/* Stage */}
                <div>
                  <label className="block text-[10px] font-syne font-700 uppercase tracking-widest text-[#1a3654]/40 mb-2">Stage</label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {STAGES.map(stage => {
                      const active = form.stage === stage;
                      return (
                        <motion.button key={stage} type="button" onClick={() => setForm(f => ({ ...f, stage }))} whileTap={{ scale: 0.96 }}
                          className="rounded-xl border py-3.5 text-center transition-all"
                          style={active
                            ? { backgroundColor: '#1a3654', borderColor: '#1a3654' }
                            : { borderColor: 'rgba(26,54,84,0.1)', backgroundColor: 'rgba(255,255,255,0.4)' }}>
                          <p className="font-syne font-700 text-xs" style={{ color: active ? 'white' : 'rgba(26,54,84,0.5)' }}>{stage}</p>
                          <p className="text-[9px] mt-1 leading-tight" style={{ color: active ? 'rgba(255,255,255,0.45)' : 'rgba(26,54,84,0.3)' }}>{STAGE_DESC[stage]}</p>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>

                {/* Mission */}
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="text-[10px] font-syne font-700 uppercase tracking-widest text-[#1a3654]/40">Mission Statement</label>
                    {errors.mission && <span className="text-[10px] text-red-400">{errors.mission}</span>}
                  </div>
                  <textarea value={form.mission} onChange={(e) => setForm(f => ({ ...f, mission: e.target.value }))}
                    className={inputCls} rows={2} placeholder="One sentence — what you build, for whom, and why now" />
                </div>

                {/* Description */}
                <div>
                  <label className="block text-[10px] font-syne font-700 uppercase tracking-widest text-[#1a3654]/40 mb-1.5">
                    Full Description <span className="font-400 normal-case text-[#1a3654]/20">(optional but recommended)</span>
                  </label>
                  <textarea value={form.description} onChange={(e) => setForm(f => ({ ...f, description: e.target.value }))}
                    className={inputCls} rows={4} placeholder="Traction, vision, market size, team background..." />
                </div>
              </motion.div>
            )}

            {/* ── STEP 1: Skill & Description ── */}
            {step === 1 && (
              <motion.div key="step1" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }} className="space-y-6">
                <div>
                  <h2 className="font-serif text-3xl text-[#1a3654] mb-1">Skill & team</h2>
                  <p className="font-syne text-xs text-[#1a3654]/40">What kind of expert are you looking for?</p>
                </div>

                {/* Skill needed */}
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-[10px] font-syne font-700 uppercase tracking-widest text-[#1a3654]/40">Primary Skill Required</label>
                    {errors.skillRequired && <span className="text-[10px] text-red-400">{errors.skillRequired}</span>}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {SKILL_OPTIONS.map(skill => {
                      const active = form.skillRequired === skill;
                      return (
                        <button key={skill} type="button" onClick={() => setForm(f => ({ ...f, skillRequired: skill }))}
                          className="text-[10px] font-syne font-600 px-3.5 py-2 rounded-full border transition-all"
                          style={active
                            ? { backgroundColor: '#1a3654', borderColor: '#1a3654', color: 'white' }
                            : { borderColor: 'rgba(26,54,84,0.12)', color: 'rgba(26,54,84,0.45)', backgroundColor: 'rgba(255,255,255,0.5)' }}>
                          {skill}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Team members */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-[10px] font-syne font-700 uppercase tracking-widest text-[#1a3654]/40">Team Members</label>
                    <button type="button"
                      onClick={() => setForm(f => ({ ...f, teamMembers: [...f.teamMembers, { name: '', role: '' }] }))}
                      className="text-[9px] font-syne font-700 text-[#4A8EC2] uppercase tracking-widest hover:underline">
                      + Add Member
                    </button>
                  </div>
                  <div className="space-y-2">
                    {form.teamMembers.map((member, i) => (
                      <div key={i} className="flex gap-2 items-center">
                        <div className="w-7 h-7 rounded-full flex items-center justify-center font-syne font-700 text-[10px] text-white flex-shrink-0" style={{ backgroundColor: '#1a3654' }}>
                          {i + 1}
                        </div>
                        <input type="text" placeholder="Full name" value={member.name} onChange={(e) => updateTeamMember(i, 'name', e.target.value)} className={`${inputCls} flex-1`} />
                        <input type="text" placeholder="Role / title" value={member.role} onChange={(e) => updateTeamMember(i, 'role', e.target.value)} className={`${inputCls} flex-1`} />
                        {i > 0 && (
                          <button type="button" onClick={() => setForm(f => ({ ...f, teamMembers: f.teamMembers.filter((_, j) => j !== i) }))}
                            className="w-9 h-9 flex items-center justify-center rounded-xl border border-[#1a3654]/10 text-[#1a3654]/25 hover:text-red-400 hover:border-red-200 transition-all text-lg flex-shrink-0">
                            ×
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* ── STEP 2: Token Pool ── */}
            {step === 2 && (
              <motion.div key="step2" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }} className="space-y-6">
                <div>
                  <h2 className="font-serif text-3xl text-[#1a3654] mb-1">Token pool</h2>
                  <p className="font-syne text-xs text-[#1a3654]/40">Define the equity pool investors will earn from.</p>
                </div>

                {/* Hours */}
                <div>
                  <div className="flex justify-between mb-1.5">
                    <label className="text-[10px] font-syne font-700 uppercase tracking-widest text-[#1a3654]/40">Estimated Hours Needed</label>
                    {errors.estimatedHours && <span className="text-[10px] text-red-400">{errors.estimatedHours}</span>}
                  </div>
                  <input type="number" min={1} value={form.estimatedHours} onChange={(e) => setForm(f => ({ ...f, estimatedHours: Number(e.target.value) }))} className={inputCls} />
                  <p className="text-[9px] font-syne text-[#1a3654]/25 mt-1.5">Total skill-hours required to complete the project</p>
                </div>

                {/* Token pool */}
                <div>
                  <div className="flex justify-between mb-1.5">
                    <label className="text-[10px] font-syne font-700 uppercase tracking-widest text-[#1a3654]/40">Total Token Pool</label>
                    {errors.totalTokenPool && <span className="text-[10px] text-red-400">{errors.totalTokenPool}</span>}
                  </div>
                  <input type="number" min={100} step={100} value={form.totalTokenPool} onChange={(e) => setForm(f => ({ ...f, totalTokenPool: Number(e.target.value) }))} className={inputCls} />
                  <p className="text-[9px] font-syne text-[#1a3654]/25 mt-1.5">How many tokens are available for skill investors to earn</p>
                </div>

                {/* Visual breakdown */}
                {form.estimatedHours > 0 && form.totalTokenPool > 0 && (
                  <div className="rounded-2xl overflow-hidden border border-[#1a3654]/8">
                    <div className="px-5 py-4 grid grid-cols-3 divide-x divide-[#1a3654]/6" style={{ backgroundColor: 'rgba(255,255,255,0.45)' }}>
                      {[
                        { label: 'tokens / hour', value: tokenPerHour.toLocaleString() },
                        { label: 'base price', value: '$0.10' },
                        { label: 'max price', value: '$0.20' },
                      ].map(({ label, value }) => (
                        <div key={label} className="text-center px-3">
                          <p className="font-serif text-2xl text-[#1a3654]">{value}</p>
                          <p className="text-[9px] font-syne text-[#1a3654]/30 mt-0.5">{label}</p>
                        </div>
                      ))}
                    </div>
                    <div className="px-5 py-3 bg-[#1a3654]/4">
                      <p className="text-[9px] font-syne text-[#1a3654]/35 leading-relaxed">
                        Token price starts at $0.10 and rises to $0.20 as the pool fills. Early contributors get the best rate.
                      </p>
                    </div>
                  </div>
                )}

                {/* Summary card */}
                <div className="rounded-2xl border border-[#1a3654]/8 p-6 space-y-3" style={{ backgroundColor: 'rgba(255,255,255,0.4)' }}>
                  <p className="text-[9px] font-syne uppercase tracking-widest text-[#1a3654]/30 mb-4">Project Summary</p>
                  {[
                    { label: 'Name', value: form.name || '—' },
                    { label: 'Stage', value: form.stage },
                    { label: 'Skill Required', value: form.skillRequired || '—' },
                    { label: 'Team Size', value: `${form.teamMembers.filter(m => m.name).length} member${form.teamMembers.filter(m => m.name).length !== 1 ? 's' : ''}` },
                  ].map(({ label, value }) => (
                    <div key={label} className="flex justify-between items-center py-1.5 border-b border-[#1a3654]/5 last:border-0">
                      <span className="text-[10px] font-syne text-[#1a3654]/35 uppercase tracking-widest">{label}</span>
                      <span className="text-[11px] font-syne font-700 text-[#1a3654] text-right max-w-[55%] leading-tight truncate">{value}</span>
                    </div>
                  ))}
                </div>

                {errors.submit && <p className="text-red-500 text-xs font-syne">{errors.submit}</p>}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Navigation */}
          <div className="flex gap-3 mt-8">
            {step > 0 && (
              <button type="button" onClick={() => setStep(s => s - 1)}
                className="px-5 py-3.5 rounded-xl border border-[#1a3654]/12 text-[#1a3654]/45 font-syne font-600 text-xs uppercase tracking-wider hover:bg-[#1a3654]/5 transition-colors">
                ← Back
              </button>
            )}
            {step < 2 ? (
              <motion.button type="button" onClick={handleNext} whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.97 }}
                className="flex-1 py-3.5 rounded-xl font-syne font-700 text-xs uppercase tracking-widest text-white transition-all"
                style={{ backgroundColor: '#1a3654' }}>
                Continue →
              </motion.button>
            ) : (
              <motion.button type="submit" disabled={loading} whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.97 }}
                className="flex-1 py-3.5 rounded-xl font-syne font-700 text-xs uppercase tracking-widest text-white disabled:opacity-50 transition-all"
                style={{ backgroundColor: '#1a3654' }}>
                {loading ? 'Publishing…' : 'Publish to Marketplace'}
              </motion.button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
