import React from 'react';
import { 
  BarChart3, 
  Clock, 
  CheckCircle2, 
  Flame, 
  Target, 
  TrendingUp, 
  Sparkles, 
  Zap, 
  FolderKanban 
} from 'lucide-react';
import { formatDuration, getCategoryBadge } from '../utils/formatters.js';

export default function AnalyticsDashboard({ analytics }) {
  if (!analytics) return null;

  const { overview, categoryBreakdown, energyDistribution, dailyTrend } = analytics;

  const maxMinutes = Math.max(...(dailyTrend || []).map(d => d.minutes), 60);

  return (
    <div className="space-y-6">
      
      {/* 4-Card Metric Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        
        {/* Total Focus Time */}
        <div className="p-4 sm:p-5 rounded-2xl glass-card relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Total Focus</span>
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="font-mono text-2xl sm:text-3xl font-extrabold text-white">
              {overview.totalCompletedHours}h
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {overview.totalCompletedMinutes} mins logged
            </p>
          </div>
        </div>

        {/* Completion Rate */}
        <div className="p-4 sm:p-5 rounded-2xl glass-card relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Completion</span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="font-mono text-2xl sm:text-3xl font-extrabold text-emerald-400">
              {overview.completionRate}%
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {overview.completedSessionsCount} of {overview.totalSessions} sessions
            </p>
          </div>
        </div>

        {/* Avg Focus Score */}
        <div className="p-4 sm:p-5 rounded-2xl glass-card relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Avg Focus Rating</span>
            <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <Target className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="font-mono text-2xl sm:text-3xl font-extrabold text-cyan-300">
              {overview.avgFocusScore}<span className="text-sm font-normal text-slate-400">/10</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Self-rated momentum
            </p>
          </div>
        </div>

        {/* Focus Streak */}
        <div className="p-4 sm:p-5 rounded-2xl glass-card relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Focus Streak</span>
            <div className="p-2 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/20">
              <Flame className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="font-mono text-2xl sm:text-3xl font-extrabold text-rose-400">
              {overview.currentStreak} <span className="text-sm font-normal text-slate-400">days</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Consistent execution
            </p>
          </div>
        </div>

      </div>

      {/* Visual Charts: Left Daily Trend Bar Chart, Right Category Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Daily Focus Bar Chart (7 Cols) */}
        <div className="lg:col-span-7 p-5 sm:p-6 rounded-3xl glass-card space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-indigo-400" />
                <span>Daily Focus Volume (Last 7 Days)</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">Completed focus time in minutes</p>
            </div>
          </div>

          {/* Bar chart visualization */}
          <div className="pt-4 flex items-end justify-between gap-2 h-44 border-b border-slate-800 pb-2">
            {(dailyTrend || []).map((day, idx) => {
              const heightPercent = Math.max(8, Math.round((day.minutes / maxMinutes) * 100));
              const isToday = idx === dailyTrend.length - 1;

              return (
                <div key={day.date} className="flex-1 flex flex-col items-center gap-2 group">
                  <div className="relative w-full flex items-end justify-center h-32">
                    {/* Tooltip */}
                    <div className="absolute -top-7 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900 text-cyan-300 text-[10px] font-mono font-bold px-1.5 py-0.5 rounded border border-indigo-500/40 pointer-events-none whitespace-nowrap shadow-lg">
                      {day.minutes}m
                    </div>
                    {/* Bar */}
                    <div
                      style={{ height: `${heightPercent}%` }}
                      className={`w-full max-w-[28px] rounded-t-lg transition-all duration-500 ${
                        isToday
                          ? 'bg-gradient-to-t from-indigo-600 to-cyan-400 shadow-md shadow-indigo-500/30'
                          : day.minutes > 0
                          ? 'bg-gradient-to-t from-indigo-900 to-indigo-500 hover:from-indigo-700 hover:to-cyan-500'
                          : 'bg-slate-900 border border-slate-800'
                      }`}
                    />
                  </div>
                  <span className={`text-[11px] font-semibold ${isToday ? 'text-cyan-300' : 'text-slate-400'}`}>
                    {day.day}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Category Breakdown Progress Bars (5 Cols) */}
        <div className="lg:col-span-5 p-5 sm:p-6 rounded-3xl glass-card space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <FolderKanban className="w-4 h-4 text-purple-400" />
              <span>Domain Distribution</span>
            </h3>
          </div>

          <div className="space-y-3 pt-1">
            {categoryBreakdown && categoryBreakdown.length > 0 ? (
              categoryBreakdown.map((cat) => {
                const badge = getCategoryBadge(cat.name);
                return (
                  <div key={cat.name} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-200">{cat.name}</span>
                      <span className="font-mono text-slate-400">{cat.minutes}m ({cat.percentage}%)</span>
                    </div>
                    <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                      <div
                        style={{ width: `${Math.max(5, cat.percentage)}%` }}
                        className="h-full bg-gradient-to-r from-indigo-600 via-purple-500 to-cyan-400 rounded-full transition-all duration-700"
                      />
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-xs text-slate-500 py-6 text-center">Complete your first session to see domain breakdown.</p>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
