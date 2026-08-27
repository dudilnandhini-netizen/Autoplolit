import React, { useState } from 'react';
import { 
  Play, 
  Pause, 
  Plus, 
  CheckCircle2, 
  Circle, 
  Coffee, 
  ShieldAlert, 
  Sparkles, 
  Flag, 
  ChevronRight, 
  RotateCcw, 
  MessageSquare, 
  CheckSquare,
  Clock,
  Zap,
  Activity,
  X
} from 'lucide-react';
import { useSession } from '../context/SessionContext.jsx';
import { formatSeconds, getCategoryBadge, getEnergyBadge } from '../utils/formatters.js';

export default function ActiveTimerView({ onOpenDistractionModal, onCompleteEarly }) {
  const {
    activeSession,
    logs,
    currentTaskIndex,
    timeLeft,
    isPaused,
    isBreakMode,
    breakTimeLeft,
    checkInPrompt,
    dismissCheckInPrompt,
    togglePause,
    addTime,
    selectTask,
    toggleTaskCompleted
  } = useSession();

  const [activeTab, setActiveTab] = useState('tasks'); // 'tasks' or 'logs'

  if (!activeSession) return null;

  const plan = typeof activeSession.ai_plan === 'string' ? JSON.parse(activeSession.ai_plan) : activeSession.ai_plan;
  const tasks = plan.tasks || [];
  const currentTask = tasks[currentTaskIndex] || {
    title: activeSession.goal_description,
    durationMinutes: activeSession.duration_minutes,
    objective: 'Focus on primary objective.'
  };

  // Timer calculations
  const totalTaskSeconds = isBreakMode ? 5 * 60 : (currentTask.durationMinutes || 25) * 60;
  const currentSeconds = isBreakMode ? breakTimeLeft : timeLeft;
  const progressRatio = Math.max(0, Math.min(1, currentSeconds / (totalTaskSeconds || 1)));
  
  const circleRadius = 130;
  const circleCircumference = 2 * Math.PI * circleRadius;
  const strokeDashoffset = circleCircumference - (progressRatio * circleCircumference);

  const isWarning = !isBreakMode && currentSeconds <= 180; // under 3 mins

  const completedCount = tasks.filter(t => t.completed).length;

  return (
    <div className="space-y-6">
      
      {/* Session Title & Metadata Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-4 rounded-2xl glass-panel border border-slate-800">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <span className="flex items-center gap-1.5 text-xs font-mono font-semibold px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/40">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              ACTIVE FOCUS SESSION
            </span>

            {activeSession.category && (
              <span className={`text-xs px-2.5 py-0.5 rounded-full border ${getCategoryBadge(activeSession.category).bg} ${getCategoryBadge(activeSession.category).text} ${getCategoryBadge(activeSession.category).border}`}>
                {activeSession.category}
              </span>
            )}

            {activeSession.energy_level && (
              <span className={`text-xs px-2.5 py-0.5 rounded-full ${getEnergyBadge(activeSession.energy_level).bg} ${getEnergyBadge(activeSession.energy_level).text}`}>
                {activeSession.energy_level}
              </span>
            )}
          </div>

          <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
            {activeSession.goal_description}
          </h1>
        </div>

        {/* Global Action CTA buttons */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenDistractionModal}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs text-white bg-gradient-to-r from-rose-600 via-amber-600 to-rose-500 hover:from-rose-500 hover:to-amber-500 shadow-lg shadow-rose-600/20 active:scale-95 transition-all"
          >
            <ShieldAlert className="w-4 h-4 animate-bounce" />
            <span>AI Distraction Interceptor</span>
          </button>

          <button
            type="button"
            onClick={onCompleteEarly}
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl font-semibold text-xs text-emerald-300 bg-emerald-950/80 border border-emerald-500/40 hover:bg-emerald-900/60 transition-all"
          >
            <Flag className="w-4 h-4" />
            <span>Finish Session</span>
          </button>
        </div>
      </div>

      {/* AI Check-in Notification Banner (if active) */}
      {checkInPrompt && (
        <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-950/90 via-slate-900 to-purple-950/90 border border-indigo-500/50 shadow-xl shadow-indigo-500/10 flex items-start justify-between gap-4 animate-fadeIn">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-indigo-500/20 border border-indigo-500/40 text-cyan-300">
              <Sparkles className="w-5 h-5 animate-spin-slow" />
            </div>
            <div>
              <div className="text-xs font-mono font-bold text-cyan-300 uppercase tracking-wider">
                AI Autopilot Check-In
              </div>
              <p className="text-sm font-medium text-slate-100 mt-0.5">
                {checkInPrompt}
              </p>
              <div className="flex items-center gap-2 mt-2">
                <button
                  type="button"
                  onClick={dismissCheckInPrompt}
                  className="px-3 py-1 rounded-lg text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/30 transition-colors"
                >
                  ⚡ Yes, In Flow!
                </button>
                <button
                  type="button"
                  onClick={() => {
                    dismissCheckInPrompt();
                    onOpenDistractionModal();
                  }}
                  className="px-3 py-1 rounded-lg text-xs font-semibold bg-rose-500/20 text-rose-300 border border-rose-500/30 hover:bg-rose-500/30 transition-colors"
                >
                  ⚠️ Feeling Distracted
                </button>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={dismissCheckInPrompt}
            className="text-slate-400 hover:text-slate-200 p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main Focus Cockpit: Left Hero Timer & Right Task Stream */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Huge Circular Timer & Controls (7 Cols) */}
        <div className="lg:col-span-7 flex flex-col items-center justify-center p-6 sm:p-8 rounded-3xl glass-card relative overflow-hidden">
          
          {/* Subtle status halo */}
          <div className="text-center mb-4">
            <span className={`text-xs font-mono font-bold uppercase tracking-widest px-3 py-1 rounded-full border ${
              isBreakMode 
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                : isWarning
                ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                : 'bg-indigo-500/10 text-indigo-300 border-indigo-500/30'
            }`}>
              {isBreakMode ? '☕ Micro-Break Recharge' : `Step 0${currentTaskIndex + 1} of 0${tasks.length}`}
            </span>
          </div>

          {/* SVG Circular Countdown */}
          <div className="relative flex items-center justify-center my-2">
            <svg
              className={`w-72 h-72 sm:w-80 sm:h-80 transform -rotate-90 ${
                isBreakMode ? 'timer-glow-break' : isWarning ? 'timer-glow-warning' : 'timer-glow'
              }`}
              viewBox="0 0 300 300"
            >
              {/* Background track circle */}
              <circle
                cx="150"
                cy="150"
                r={circleRadius}
                fill="none"
                stroke="rgba(30, 41, 59, 0.7)"
                strokeWidth="12"
              />
              {/* Progress animated circle */}
              <circle
                cx="150"
                cy="150"
                r={circleRadius}
                fill="none"
                stroke={isBreakMode ? '#10b981' : isWarning ? '#f59e0b' : '#6366f1'}
                strokeWidth="12"
                strokeDasharray={circleCircumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                className="transition-all duration-1000 ease-linear"
              />
            </svg>

            {/* Inner Content Display */}
            <div className="absolute flex flex-col items-center justify-center text-center px-4">
              <span className="font-mono text-5xl sm:text-6xl font-extrabold tracking-tight text-white drop-shadow-md">
                {formatSeconds(currentSeconds)}
              </span>
              
              <span className="text-xs sm:text-sm font-semibold text-slate-300 mt-2 line-clamp-1 max-w-[200px]">
                {isBreakMode ? 'Rest your eyes & hydrate' : currentTask.title}
              </span>

              {isPaused && (
                <span className="text-xs font-mono font-bold text-amber-400 bg-amber-950/80 border border-amber-500/40 px-2.5 py-0.5 rounded-full mt-2 animate-pulse">
                  PAUSED
                </span>
              )}
            </div>
          </div>

          {/* Current Micro-Task Objective Callout */}
          {!isBreakMode && (
            <div className="w-full max-w-md mt-4 p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 text-center">
              <div className="text-[11px] font-mono text-cyan-400 uppercase tracking-wider font-bold mb-0.5">
                Current Micro-Objective:
              </div>
              <p className="text-xs text-slate-200 leading-relaxed">
                {currentTask.objective}
              </p>
            </div>
          )}

          {/* Controls Bar */}
          <div className="flex items-center gap-3 mt-6">
            <button
              type="button"
              onClick={togglePause}
              className={`p-4 rounded-2xl font-bold text-white shadow-xl transition-all active:scale-95 flex items-center justify-center ${
                isPaused
                  ? 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/30'
                  : 'bg-indigo-600 hover:bg-indigo-500 shadow-indigo-600/30'
              }`}
              title={isPaused ? 'Resume Session' : 'Pause Session'}
            >
              {isPaused ? <Play className="w-6 h-6 fill-current" /> : <Pause className="w-6 h-6 fill-current" />}
            </button>

            <button
              type="button"
              onClick={() => addTime(5)}
              className="flex items-center gap-1.5 px-4 py-3.5 rounded-2xl bg-slate-900 border border-slate-700 hover:bg-slate-800 text-slate-200 font-semibold text-xs transition-all shadow-md active:scale-95"
              title="Add 5 minutes to current task"
            >
              <Plus className="w-4 h-4 text-cyan-400" />
              <span>+5 min</span>
            </button>

            <button
              type="button"
              onClick={() => toggleTaskCompleted(currentTaskIndex)}
              className="flex items-center gap-1.5 px-4 py-3.5 rounded-2xl bg-indigo-950/80 border border-indigo-500/40 hover:bg-indigo-900/80 text-cyan-300 font-semibold text-xs transition-all shadow-md active:scale-95"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Mark Done</span>
            </button>
          </div>

        </div>

        {/* Right Column: Micro-Tasks Stepper & Real-Time Logs (5 Cols) */}
        <div className="lg:col-span-5 flex flex-col rounded-3xl glass-card overflow-hidden">
          
          {/* Header tabs */}
          <div className="flex items-center border-b border-slate-800 p-2 bg-slate-950/40">
            <button
              type="button"
              onClick={() => setActiveTab('tasks')}
              className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                activeTab === 'tasks'
                  ? 'bg-slate-800 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <CheckSquare className="w-4 h-4 text-cyan-400" />
              <span>Task Breakdown ({completedCount}/{tasks.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('logs')}
              className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                activeTab === 'logs'
                  ? 'bg-slate-800 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Activity className="w-4 h-4 text-indigo-400" />
              <span>Session Log ({logs.length})</span>
            </button>
          </div>

          {/* Tab Content */}
          <div className="p-4 flex-1 overflow-y-auto max-h-[460px] space-y-2.5">
            {activeTab === 'tasks' ? (
              tasks.map((task, idx) => {
                const isCurrent = currentTaskIndex === idx;
                const isDone = !!task.completed;

                return (
                  <div
                    key={idx}
                    onClick={() => selectTask(idx)}
                    className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-start gap-3 ${
                      isCurrent
                        ? 'bg-indigo-950/60 border-indigo-500 shadow-md shadow-indigo-500/10'
                        : isDone
                        ? 'bg-slate-900/40 border-slate-800/60 opacity-75'
                        : 'bg-slate-900/60 border-slate-800/80 hover:border-slate-700'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleTaskCompleted(idx);
                      }}
                      className="mt-0.5 text-slate-400 hover:text-emerald-400 transition-colors"
                    >
                      {isDone ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400 fill-emerald-500/20" />
                      ) : (
                        <Circle className="w-5 h-5 text-slate-500" />
                      )}
                    </button>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className={`text-xs font-bold truncate ${isDone ? 'line-through text-slate-400' : isCurrent ? 'text-cyan-300' : 'text-slate-200'}`}>
                          {task.title}
                        </span>
                        <span className="text-[11px] font-mono text-slate-400 shrink-0">
                          {task.durationMinutes}m
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 line-clamp-2 mt-0.5">
                        {task.objective}
                      </p>
                    </div>

                    {isCurrent && (
                      <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping mt-1.5 shrink-0" />
                    )}
                  </div>
                );
              })
            ) : (
              <div className="space-y-2">
                {logs.length === 0 ? (
                  <p className="text-xs text-slate-500 text-center py-6">No interaction logs recorded yet.</p>
                ) : (
                  logs.map((log, idx) => (
                    <div
                      key={log.id || idx}
                      className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800/80 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                        <span className={`uppercase font-bold ${
                          log.log_type === 'intervention' 
                            ? 'text-rose-400' 
                            : log.log_type === 'task_completed'
                            ? 'text-emerald-400'
                            : 'text-indigo-300'
                        }`}>
                          {log.log_type}
                        </span>
                        <span>{new Date(log.created_at || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      <p className="text-slate-300 leading-snug">{log.message}</p>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
}
