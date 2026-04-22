import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { portfolio as portfolioApi, AuthUser } from '../api';

interface PortfolioModalProps {
  onClose: () => void;
  onSubmitted: (user: AuthUser) => void;
}

const SKILL_OPTIONS = [
  'Full-Stack Development','Frontend Development','Backend Development','Mobile Development',
  'Machine Learning Engineering','Data Science','Smart Contract Development','Product Design (UX/UI)',
  'Brand Design','Growth Marketing','Content Strategy','Business Development',
  'Legal & Compliance','Finance & Accounting','DevOps / Infrastructure','Cybersecurity',
];

const inputCls = 'w-full rounded-xl border border-[#1a3654]/10 bg-white/70 px-4 py-3 font-syne text-sm text-[#1a3654] focus:outline-none focus:ring-1 focus:ring-[#1a3654]/30 transition-all placeholder-[#1a3654]/25 hover:border-[#1a3654]/25';

export default function PortfolioModal({ onClose, onSubmitted }: PortfolioModalProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const [form, setForm] = useState({
    bio: '',
    skills: [] as string[],
    yearsExperience: '',
    linkedinUrl: '',
    githubUrl: '',
    portfolioUrl: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  function toggleSkill(skill: string) {
    setForm(f => ({
      ...f,
      skills: f.skills.includes(skill) ? f.skills.filter(s => s !== skill) : [...f.skills, skill],
    }));
  }

  function validateStep1() {
    const e: Record<string, string> = {};
    if (!form.bio.trim() || form.bio.trim().length < 20) e.bio = 'Please write at least 20 characters';
    if (form.skills.length === 0) e.skills = 'Select at least one skill';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleNext() {
    if (validateStep1()) setStep(2);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await portfolioApi.submit({
        bio: form.bio.trim(),
        skills: form.skills,
        linkedinUrl: form.linkedinUrl.trim() || undefined,
        githubUrl: form.githubUrl.trim() || undefined,
        portfolioUrl: form.portfolioUrl.trim() || undefined,
        yearsExperience: form.yearsExperience ? parseInt(form.yearsExperience) : undefined,
      });
      onSubmitted(user);
    } catch (err: any) {
      setErrors({ submit: err.message || 'Failed to save portfolio' });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(10,10,20,0.6)' }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 16 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-lg rounded-2xl overflow-hidden shadow-2xl"
        style={{ backgroundColor: '#EAF2FA' }}
      >
        {/* Header */}
        <div className="px-8 pt-7 pb-6 border-b border-[#4A8EC2]/20" style={{ backgroundColor: '#1a3654' }}>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[#4A8EC2] text-[10px] font-syne font-700 uppercase tracking-[0.22em] mb-2">
                Step {step} of 2 — Before You Invest
              </p>
              <h2 className="font-serif text-2xl text-white leading-tight">
                {step === 1 ? 'Tell us about your skills' : 'Add your links'}
              </h2>
              <p className="text-white/40 font-syne text-xs mt-1.5 leading-relaxed">
                {step === 1
                  ? 'Founders review investor profiles before accepting skill investments.'
                  : 'Optional but strongly recommended — links build trust with founders.'}
              </p>
            </div>
            <button onClick={onClose} className="text-white/30 hover:text-white transition-colors text-2xl leading-none mt-0.5">×</button>
          </div>

          {/* Progress bar */}
          <div className="mt-5 h-0.5 rounded-full bg-white/10 overflow-hidden">
            <motion.div
              animate={{ width: step === 1 ? '50%' : '100%' }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="h-full rounded-full"
              style={{ backgroundColor: '#4A8EC2' }}
            />
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <AnimatePresence mode="wait">
            {step === 1 ? (
              <motion.div key="step1"
                initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
                className="px-8 py-6 space-y-5"
              >
                {/* Bio */}
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="text-[10px] font-syne font-700 uppercase tracking-widest text-[#1a3654]/45">
                      Professional Bio
                    </label>
                    {errors.bio && <span className="text-[10px] text-red-400">{errors.bio}</span>}
                  </div>
                  <textarea
                    value={form.bio}
                    onChange={(e) => setForm(f => ({ ...f, bio: e.target.value }))}
                    className={inputCls}
                    rows={3}
                    placeholder="Briefly describe your expertise, background, and what kinds of projects excite you..."
                  />
                  <p className="text-[9px] font-syne text-[#1a3654]/25 mt-1">{form.bio.length} / 20 min</p>
                </div>

                {/* Skills */}
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-[10px] font-syne font-700 uppercase tracking-widest text-[#1a3654]/45">
                      Your Skills
                    </label>
                    {errors.skills && <span className="text-[10px] text-red-400">{errors.skills}</span>}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {SKILL_OPTIONS.map(skill => {
                      const active = form.skills.includes(skill);
                      return (
                        <button
                          key={skill} type="button" onClick={() => toggleSkill(skill)}
                          className="text-[10px] font-syne font-600 px-3 py-1.5 rounded-full border transition-all"
                          style={active
                            ? { backgroundColor: '#1a3654', borderColor: '#1a3654', color: 'white' }
                            : { borderColor: 'rgba(26,54,84,0.15)', color: 'rgba(26,54,84,0.5)' }}
                        >
                          {skill}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Years */}
                <div>
                  <label className="block text-[10px] font-syne font-700 uppercase tracking-widest text-[#1a3654]/45 mb-1.5">
                    Years of Experience
                  </label>
                  <input
                    type="number" min={0} max={50} value={form.yearsExperience}
                    onChange={(e) => setForm(f => ({ ...f, yearsExperience: e.target.value }))}
                    className={inputCls}
                    placeholder="e.g. 5"
                  />
                </div>
              </motion.div>
            ) : (
              <motion.div key="step2"
                initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
                className="px-8 py-6 space-y-4"
              >
                {[
                  { key: 'linkedinUrl', label: 'LinkedIn', placeholder: 'https://linkedin.com/in/yourname' },
                  { key: 'githubUrl', label: 'GitHub', placeholder: 'https://github.com/yourname' },
                  { key: 'portfolioUrl', label: 'Portfolio / Website', placeholder: 'https://yoursite.com' },
                ].map(({ key, label, placeholder }) => (
                  <div key={key}>
                    <label className="block text-[10px] font-syne font-700 uppercase tracking-widest text-[#1a3654]/45 mb-1.5">
                      {label} <span className="text-[#1a3654]/25 normal-case font-400">(optional)</span>
                    </label>
                    <input
                      type="url"
                      value={(form as any)[key]}
                      onChange={(e) => setForm(f => ({ ...f, [key]: e.target.value }))}
                      className={inputCls}
                      placeholder={placeholder}
                    />
                  </div>
                ))}

                {/* Preview */}
                <div className="rounded-xl bg-white/40 border border-[#1a3654]/8 px-5 py-4">
                  <p className="text-[9px] font-syne uppercase tracking-widest text-[#1a3654]/30 mb-3">Your Profile Preview</p>
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {form.skills.map(s => (
                      <span key={s} className="text-[9px] font-syne font-600 px-2 py-0.5 rounded-full text-white" style={{ backgroundColor: '#1a3654' }}>{s}</span>
                    ))}
                  </div>
                  <p className="text-xs font-syne text-[#1a3654]/45 leading-relaxed line-clamp-2">{form.bio || '—'}</p>
                </div>

                {errors.submit && <p className="text-red-500 text-xs font-syne">{errors.submit}</p>}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="px-8 pb-8 flex gap-3">
            {step === 2 && (
              <button type="button" onClick={() => setStep(1)}
                className="px-5 py-3 rounded-xl border border-[#1a3654]/15 text-[#1a3654]/45 font-syne font-600 text-xs uppercase tracking-wider hover:bg-[#1a3654]/5 transition-colors">
                Back
              </button>
            )}
            {step === 1 ? (
              <button type="button" onClick={handleNext}
                className="flex-1 py-3 rounded-xl font-syne font-700 text-xs uppercase tracking-widest text-white transition-all hover:opacity-90 active:scale-[0.98]"
                style={{ backgroundColor: '#1a3654' }}>
                Continue →
              </button>
            ) : (
              <motion.button
                type="submit" disabled={loading}
                whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.97 }}
                className="flex-1 py-3 rounded-xl font-syne font-700 text-xs uppercase tracking-widest text-white disabled:opacity-50 transition-all"
                style={{ backgroundColor: '#1a3654' }}>
                {loading ? 'Saving…' : 'Submit Portfolio & Invest'}
              </motion.button>
            )}
          </div>
        </form>
      </motion.div>
    </div>
  );
}
