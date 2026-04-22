import { useState, useEffect } from 'react';
import { ApiProject as Project } from '../api';

interface InvestModalProps {
  project: Project;
  onClose: () => void;
  onConfirm: (data: {
    hourlyRate: number;
    hoursInvested: number;
    riskMultiplier: number;
    tokensEarned: number;
  }) => void;
}

const MULTIPLIER_LABELS: Record<string, string> = {
  '1': 'Safe — stable startup, clear scope',
  '1.5': 'Balanced — some market risk',
  '2': 'Growth — early-stage bet',
  '2.5': 'Aggressive — high-upside play',
  '3': 'Moon shot — maximum risk',
};

function closestLabel(val: number): string {
  const key = Object.keys(MULTIPLIER_LABELS).reduce((prev, curr) =>
    Math.abs(parseFloat(curr) - val) < Math.abs(parseFloat(prev) - val) ? curr : prev
  );
  return MULTIPLIER_LABELS[key];
}

export default function InvestModal({ project, onClose, onConfirm }: InvestModalProps) {
  const [hourlyRate, setHourlyRate] = useState(150);
  const [hoursInvested, setHoursInvested] = useState(10);
  const [riskMultiplier, setRiskMultiplier] = useState(1.5);
  const [projected, setProjected] = useState(0);

  useEffect(() => {
    setProjected(Math.round(hourlyRate * hoursInvested * riskMultiplier));
  }, [hourlyRate, hoursInvested, riskMultiplier]);

  const maxHours = project.hoursRemaining;
  const maxTokens = project.tokensRemaining;
  const wouldExceedTokens = projected > maxTokens;

  function handleConfirm() {
    if (wouldExceedTokens || projected === 0) return;
    onConfirm({ hourlyRate, hoursInvested, riskMultiplier, tokensEarned: projected });
  }

  const inputCls = 'w-full rounded-xl border border-[#4A8EC2]/30 bg-white/60 px-4 py-3 font-syne text-[#0a0a0f] focus:outline-none focus:ring-2 focus:ring-[#1a3654] transition-all text-base';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(10,10,20,0.55)' }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="w-full max-w-lg rounded-2xl overflow-hidden shadow-2xl" style={{ backgroundColor: '#EAF2FA' }}>
        {/* Header */}
        <div className="px-8 py-6 border-b border-[#4A8EC2]/20" style={{ backgroundColor: '#1a3654' }}>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[#4A8EC2] text-xs font-syne font-600 uppercase tracking-widest mb-1">
                Skill-to-Equity Calculator
              </p>
              <h2 className="font-serif text-2xl text-white">{project.name}</h2>
              <p className="text-white/55 text-sm mt-0.5 font-syne">{project.skillRequired}</p>
            </div>
            <button onClick={onClose} className="text-white/40 hover:text-white transition-colors text-2xl leading-none mt-0.5">×</button>
          </div>
        </div>

        <div className="px-8 py-6 space-y-5">
          {/* Rate */}
          <div>
            <label className="block text-xs font-syne font-600 uppercase tracking-widest text-[#1a3654]/55 mb-2">
              Market Hourly Rate ($)
            </label>
            <input
              type="number" min={1} value={hourlyRate}
              onChange={(e) => setHourlyRate(Math.max(1, Number(e.target.value)))}
              className={inputCls}
              placeholder="e.g. 150"
            />
          </div>

          {/* Hours */}
          <div>
            <div className="flex justify-between mb-2">
              <label className="text-xs font-syne font-600 uppercase tracking-widest text-[#1a3654]/55">
                Hours to Invest
              </label>
              <span className="text-xs font-syne text-[#4A8EC2]">{maxHours}h available in project</span>
            </div>
            <input
              type="number" min={1} max={maxHours} value={hoursInvested}
              onChange={(e) => setHoursInvested(Math.min(Math.max(1, Number(e.target.value)), maxHours))}
              className={inputCls}
            />
          </div>

          {/* Risk multiplier */}
          <div>
            <div className="flex justify-between mb-2">
              <label className="text-xs font-syne font-600 uppercase tracking-widest text-[#1a3654]/55">
                Risk Multiplier
              </label>
              <span className="text-sm font-syne font-700 text-[#1a3654]">{riskMultiplier}x</span>
            </div>
            <input
              type="range" min={1} max={3} step={0.1} value={riskMultiplier}
              onChange={(e) => setRiskMultiplier(parseFloat(e.target.value))}
              className="w-full accent-[#1a3654]"
            />
            <div className="flex justify-between text-xs text-[#1a3654]/35 font-syne mt-1">
              <span>1x</span><span>2x</span><span>3x</span>
            </div>
            <p className="text-xs font-syne text-[#1a3654]/50 mt-1.5 italic">
              {closestLabel(riskMultiplier)}
            </p>
          </div>

          {/* Formula */}
          <div className="rounded-xl bg-white/40 border border-[#4A8EC2]/20 px-5 py-3">
            <p className="text-xs font-syne text-[#1a3654]/40 mb-1">Formula</p>
            <p className="text-sm font-syne text-[#1a3654]/70">
              ${hourlyRate} × {hoursInvested}h × {riskMultiplier}x ={' '}
              <span className="font-700 text-[#1a3654]">{projected.toLocaleString()} tokens</span>
            </p>
          </div>

          {/* Result */}
          <div
            className="rounded-2xl px-6 py-5 text-center"
            style={{ backgroundColor: wouldExceedTokens ? '#fef2f2' : '#1a3654' }}
          >
            {wouldExceedTokens ? (
              <div>
                <p className="text-red-600 font-syne font-700 text-sm uppercase tracking-widest">Exceeds Token Pool</p>
                <p className="text-red-500 text-xs mt-1">Max available: {maxTokens.toLocaleString()} tokens</p>
              </div>
            ) : (
              <div>
                <p className="text-[#4A8EC2] font-syne text-xs uppercase tracking-widest mb-2">Projected Skill Tokens</p>
                <p className="font-serif text-5xl text-white">{projected.toLocaleString()}</p>
                <p className="text-white/40 text-xs mt-2 font-syne">vesting upon project milestone delivery</p>
              </div>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="px-8 pb-8 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-3 rounded-xl border border-[#1a3654]/15 text-[#1a3654]/55 font-syne font-600 text-sm uppercase tracking-wider hover:bg-[#1a3654]/5 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            disabled={wouldExceedTokens || projected === 0}
            className="flex-1 py-3 rounded-xl font-syne font-700 text-sm uppercase tracking-wider transition-all disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90 active:scale-[0.98] text-white"
            style={{ backgroundColor: '#1a3654' }}
          >
            Confirm Investment
          </button>
        </div>
      </div>
    </div>
  );
}
