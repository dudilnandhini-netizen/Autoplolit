import React, { useState } from 'react';
import { 
  ShieldAlert, 
  Sparkles, 
  Zap, 
  Brain, 
  Smartphone, 
  Coffee, 
  Layers, 
  HelpCircle, 
  Check, 
  X, 
  Loader2, 
  ArrowRight,
  Target
} from 'lucide-react';
import { useSession } from '../context/SessionContext.jsx';

const QUICK_DISTRACTIONS = [
  {
    label: 'Brain Fog / Lost Thread',
    icon: Brain,
    reason: 'Brain fog and losing train of thought on the current task'
  },
  {
    label: 'Complex Roadblock',
    icon: HelpCircle,
    reason: 'Hit an unexpected difficult blocker and feeling stuck'
  },
  {
    label: 'Phone / Tab Urge',
    icon: Smartphone,
    reason: 'Craving dopamine / urge to browse social media or open tabs'
  },
  {
    label: 'Fatigue & Low Energy',
    icon: Coffee,
    reason: 'Feeling sudden physical or mental fatigue'
  },
  {
    label: 'Overwhelmed by Scope',
    icon: Layers,
    reason: 'Feeling overwhelmed by the scope or difficulty of the deliverable'
  }
];

export default function DistractionInterceptorModal({ isOpen, onClose }) {
  const {
    reportDistraction,
    isIntervening,
    lastIntervention,
    setLastIntervention
  } = useSession();

  const [customReason, setCustomReason] = useState('');
  const [selectedPreset, setSelectedPreset] = useState(null);

  if (!isOpen) return null;

  const handleSelectPreset = (item) => {
    setSelectedPreset(item.label);
    setCustomReason(item.reason);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const reasonToSubmit = customReason.trim() || 'General focus drift and resistance';
    await reportDistraction(reasonToSubmit);
  };

  const handleResume = () => {
    setLastIntervention(null);
    setCustomReason('');
    setSelectedPreset(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div className="w-full max-w-2xl bg-slate-900 border border-indigo-500/40 rounded-3xl p-6 sm:p-8 shadow-2xl shadow-indigo-500/20 max-h-[90vh] overflow-y-auto relative">
        
        {/* Close Button */}
        <button
          type="button"
          onClick={handleResume}
          className="absolute top-6 right-6 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-400">
            <ShieldAlert className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-white">
                AI Distraction Interceptor
              </h2>
              <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-indigo-500/20 text-cyan-300 border border-indigo-500/30">
                Live Coaching
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Notice friction without self-judgment. Let your AI co-pilot recalibrate your momentum.
            </p>
          </div>
        </div>

        {/* If Gemini Intervention is active, show the guidance */}
        {lastIntervention ? (
          <div className="space-y-6 animate-fadeIn">
            <div className="p-5 rounded-2xl bg-indigo-950/60 border border-indigo-500/40 space-y-4">
              
              {/* Cognitive Reframe */}
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-300">
                  <Brain className="w-4 h-4" />
                  <span>Cognitive Reframe</span>
                </div>
                <p className="text-sm text-slate-200 leading-relaxed pl-6">
                  {lastIntervention.mentalReframe}
                </p>
              </div>

              {/* 2-Minute Actionable Step */}
              <div className="p-4 rounded-xl bg-slate-900/90 border border-emerald-500/40 space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
                  <Zap className="w-4 h-4" />
                  <span>Your 2-Minute Immediate Micro-Step:</span>
                </div>
                <p className="text-sm font-semibold text-white leading-relaxed pl-6">
                  {lastIntervention.actionableTwoMinStep}
                </p>
              </div>

              {/* Pacing Adjustment */}
              {lastIntervention.pacingAdjustment && (
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400">
                    <Target className="w-4 h-4" />
                    <span>Pacing Strategy</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed pl-6">
                    {lastIntervention.pacingAdjustment}
                  </p>
                </div>
              )}

              {/* Affirmation */}
              {lastIntervention.affirmation && (
                <div className="pt-2 text-xs italic text-indigo-300 font-mono text-center border-t border-indigo-500/20">
                  "{lastIntervention.affirmation}"
                </div>
              )}

            </div>

            {/* Resume Button */}
            <button
              type="button"
              onClick={handleResume}
              className="w-full py-4 px-6 rounded-2xl font-bold text-white bg-gradient-to-r from-emerald-600 via-indigo-600 to-cyan-500 hover:from-emerald-500 hover:to-cyan-400 transition-all shadow-xl shadow-indigo-600/30 flex items-center justify-center gap-2 text-base"
            >
              <Check className="w-5 h-5 text-emerald-200" />
              <span>I'm Ready to Execute This Step</span>
            </button>
          </div>
        ) : (
          /* Distraction Input Form */
          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Quick Trigger Chips */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-3">
                Quick Selection: What caused the friction?
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {QUICK_DISTRACTIONS.map((item, idx) => {
                  const Icon = item.icon;
                  const isSelected = selectedPreset === item.label;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSelectPreset(item)}
                      className={`text-left p-3 rounded-xl border text-xs font-semibold flex items-center gap-3 transition-all ${
                        isSelected
                          ? 'bg-indigo-950/90 border-indigo-500 text-cyan-300 ring-1 ring-indigo-500/40'
                          : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:bg-slate-800/60 hover:text-white'
                      }`}
                    >
                      <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                        <Icon className="w-4 h-4" />
                      </div>
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Custom Friction Textarea */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
                Or describe specifically what you are experiencing:
              </label>
              <textarea
                rows={3}
                value={customReason}
                onChange={(e) => setCustomReason(e.target.value)}
                placeholder="e.g. I got stuck on this error message and started mindlessly scrolling..."
                className="w-full px-4 py-3 rounded-xl bg-slate-950/90 border border-slate-700 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/30 focus:border-rose-500"
              />
            </div>

            {/* Submit Intervention */}
            <button
              type="submit"
              disabled={isIntervening || !customReason.trim()}
              className="w-full py-4 px-6 rounded-2xl font-bold text-white bg-gradient-to-r from-rose-600 via-amber-600 to-indigo-600 hover:from-rose-500 hover:to-indigo-500 transition-all shadow-xl shadow-rose-600/25 flex items-center justify-center gap-2.5 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isIntervening ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin text-cyan-200" />
                  <span>Generating Psychological Micro-Step...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 text-amber-300" />
                  <span>Get Immediate AI Unblocking Plan</span>
                  <ArrowRight className="w-4 h-4 text-cyan-200" />
                </>
              )}
            </button>
          </form>
        )}

      </div>
    </div>
  );
}
