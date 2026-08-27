import React, { useState } from 'react';
import { 
  Sparkles, 
  Clock, 
  Zap, 
  FolderKanban, 
  ShieldAlert, 
  ArrowRight, 
  Lightbulb, 
  Flame, 
  BatteryCharging, 
  Leaf,
  Loader2
} from 'lucide-react';
import { goalFormSchema } from '../utils/validation.js';

const INSPIRATION_GOALS = [
  {
    title: 'Code Refactor Sprint',
    goal: 'Refactor authentication middleware and write comprehensive integration test suite',
    duration: 60,
    energy: 'High Focus',
    category: 'Software Development'
  },
  {
    title: 'Research Synthesis',
    goal: 'Review 3 machine learning papers and draft key methodology comparative breakdown',
    duration: 90,
    energy: 'High Focus',
    category: 'Academic Study'
  },
  {
    title: 'Landing Page Copywriting',
    goal: 'Draft compelling landing page copy, feature bullets, and hero section hook',
    duration: 45,
    energy: 'Moderate',
    category: 'Content Writing'
  },
  {
    title: 'Admin & Inbox Triage',
    goal: 'Process unread client messages, update weekly milestones, and organize project folders',
    duration: 25,
    energy: 'Low Energy / Recovery',
    category: 'Administrative Work'
  }
];

const DURATION_PRESETS = [15, 25, 45, 60, 90, 120];

const CATEGORIES = [
  'Software Development',
  'Academic Study',
  'Content Writing',
  'Strategic Planning',
  'Creative Design',
  'Administrative Work'
];

export default function GoalInputForm({ onGenerate, isGenerating }) {
  const [goalDescription, setGoalDescription] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [energyLevel, setEnergyLevel] = useState('High Focus');
  const [category, setCategory] = useState('Software Development');
  const [blockers, setBlockers] = useState('');
  const [errors, setErrors] = useState({});

  const applyInspiration = (item) => {
    setGoalDescription(item.goal);
    setDurationMinutes(item.duration);
    setEnergyLevel(item.energy);
    setCategory(item.category);
    setErrors({});
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrors({});

    const formData = {
      goalDescription,
      durationMinutes: Number(durationMinutes),
      energyLevel,
      category,
      blockers: blockers.trim() || undefined
    };

    const result = goalFormSchema.safeParse(formData);
    if (!result.success) {
      const fieldErrors = {};
      result.error.errors.forEach(err => {
        const field = err.path[0];
        fieldErrors[field] = err.message;
      });
      setErrors(fieldErrors);
      return;
    }

    onGenerate(result.data);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Inspiration Quick Chips */}
      <div>
        <div className="flex items-center gap-2 mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
          <Lightbulb className="w-4 h-4 text-amber-400" />
          <span>Quick Inspiration Presets</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {INSPIRATION_GOALS.map((item, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => applyInspiration(item)}
              className="text-left p-3 rounded-xl glass-panel-subtle hover:border-indigo-500/50 hover:bg-slate-800/80 transition-all group"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-semibold text-xs text-indigo-300 group-hover:text-cyan-300 transition-colors">
                  {item.title}
                </span>
                <span className="text-[11px] font-mono text-slate-400">{item.duration}m</span>
              </div>
              <p className="text-[12px] text-slate-400 line-clamp-2 leading-relaxed">
                {item.goal}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Main Goal Description */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="block text-sm font-semibold text-slate-200">
            Current Objective or Goal <span className="text-rose-400">*</span>
          </label>
          <span className="text-xs text-slate-400 font-mono">
            {goalDescription.length}/500 chars
          </span>
        </div>
        <div className="relative">
          <textarea
            rows={3}
            value={goalDescription}
            onChange={(e) => setGoalDescription(e.target.value)}
            placeholder="e.g. Draft the research paper introduction and outline 3 core arguments in 90 minutes..."
            className={`w-full px-4 py-3 rounded-xl bg-slate-900/90 border ${
              errors.goalDescription ? 'border-rose-500 ring-1 ring-rose-500/30' : 'border-slate-700/80 focus:border-indigo-500'
            } text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all shadow-inner`}
          />
        </div>
        {errors.goalDescription && (
          <p className="mt-1.5 text-xs text-rose-400">{errors.goalDescription}</p>
        )}
      </div>

      {/* Duration Selector */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <label className="flex items-center gap-2 text-sm font-semibold text-slate-200">
            <Clock className="w-4 h-4 text-cyan-400" />
            <span>Target Session Duration</span>
          </label>
          <div className="flex items-center gap-1.5 font-mono text-sm font-bold text-cyan-400 bg-cyan-950/60 px-2.5 py-1 rounded-lg border border-cyan-500/30">
            <span>{durationMinutes}</span>
            <span className="text-xs text-cyan-300 font-normal">minutes</span>
          </div>
        </div>

        {/* Preset buttons */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mb-3">
          {DURATION_PRESETS.map((mins) => (
            <button
              key={mins}
              type="button"
              onClick={() => setDurationMinutes(mins)}
              className={`py-2 px-3 rounded-lg text-xs font-semibold transition-all ${
                durationMinutes === mins
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 border border-indigo-400/30 scale-[1.02]'
                  : 'bg-slate-900/80 text-slate-300 border border-slate-800 hover:bg-slate-800 hover:text-white'
              }`}
            >
              {mins} mins
            </button>
          ))}
        </div>

        {/* Range Slider */}
        <div className="flex items-center gap-4">
          <input
            type="range"
            min={10}
            max={240}
            step={5}
            value={durationMinutes}
            onChange={(e) => setDurationMinutes(Number(e.target.value))}
            className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
          />
        </div>
        {errors.durationMinutes && (
          <p className="mt-1.5 text-xs text-rose-400">{errors.durationMinutes}</p>
        )}
      </div>

      {/* Energy Level & Domain Category Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Energy Level */}
        <div>
          <label className="flex items-center gap-2 text-sm font-semibold text-slate-200 mb-3">
            <Zap className="w-4 h-4 text-amber-400" />
            <span>Current Energy Level</span>
          </label>
          <div className="space-y-2">
            {[
              {
                id: 'High Focus',
                title: 'High Focus',
                desc: 'Ready for deep cognitive work, complex problem solving, or creative flow.',
                icon: Flame,
                color: 'text-rose-400 bg-rose-500/10 border-rose-500/30'
              },
              {
                id: 'Moderate',
                title: 'Moderate Energy',
                desc: 'Good baseline focus for structured tasks and continuous execution.',
                icon: BatteryCharging,
                color: 'text-amber-400 bg-amber-500/10 border-amber-500/30'
              },
              {
                id: 'Low Energy / Recovery',
                title: 'Low / Recovery',
                desc: 'Lower cognitive load, admin triage, or gradual momentum building.',
                icon: Leaf,
                color: 'text-teal-400 bg-teal-500/10 border-teal-500/30'
              }
            ].map((lvl) => {
              const Icon = lvl.icon;
              const isSelected = energyLevel === lvl.id;
              return (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => setEnergyLevel(lvl.id)}
                  className={`w-full text-left p-3 rounded-xl border transition-all flex items-start gap-3 ${
                    isSelected
                      ? `bg-slate-900 border-indigo-500 shadow-md shadow-indigo-500/10 ring-1 ring-indigo-500/30`
                      : 'bg-slate-900/60 border-slate-800/80 hover:bg-slate-800/40 text-slate-300'
                  }`}
                >
                  <div className={`p-2 rounded-lg border ${lvl.color}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-semibold text-xs text-slate-100">{lvl.title}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5 leading-snug">{lvl.desc}</div>
                  </div>
                </button>
              );
            })}
          </div>
          {errors.energyLevel && (
            <p className="mt-1.5 text-xs text-rose-400">{errors.energyLevel}</p>
          )}
        </div>

        {/* Category Domain & Blockers */}
        <div className="space-y-4">
          <div>
            <label className="flex items-center gap-2 text-sm font-semibold text-slate-200 mb-2">
              <FolderKanban className="w-4 h-4 text-purple-400" />
              <span>Target Domain</span>
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/90 border border-slate-700/80 text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat} className="bg-slate-900 text-slate-100">
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="flex items-center gap-2 text-sm font-semibold text-slate-200 mb-2">
              <ShieldAlert className="w-4 h-4 text-rose-400" />
              <span>Known Distractions or Friction (Optional)</span>
            </label>
            <input
              type="text"
              value={blockers}
              onChange={(e) => setBlockers(e.target.value)}
              placeholder="e.g. Phone notifications, complex math derivations, fatigue..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/90 border border-slate-700/80 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 shadow-inner"
            />
          </div>
        </div>

      </div>

      {/* Submit Button */}
      <div className="pt-2">
        <button
          type="submit"
          disabled={isGenerating || !goalDescription.trim()}
          className="w-full py-4 px-6 rounded-xl font-bold text-base text-white bg-gradient-to-r from-indigo-600 via-indigo-500 to-cyan-500 hover:from-indigo-500 hover:to-cyan-400 active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-xl shadow-indigo-600/25 flex items-center justify-center gap-3 group"
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin text-cyan-200" />
              <span className="bg-gradient-to-r from-white to-cyan-100 bg-clip-text text-transparent">
                Deconstructing Objective with Gemini 2.5 Flash...
              </span>
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5 text-cyan-300 group-hover:rotate-12 transition-transform" />
              <span>Generate AI Micro-Task Breakdown</span>
              <ArrowRight className="w-5 h-5 text-cyan-200 group-hover:translate-x-1 transition-transform" />
            </>
          )}
        </button>
      </div>

    </form>
  );
}
