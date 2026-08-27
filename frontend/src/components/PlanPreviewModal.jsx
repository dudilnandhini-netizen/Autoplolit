import React, { useState } from 'react';
import { 
  Rocket, 
  Clock, 
  CheckCircle2, 
  Coffee, 
  Sparkles, 
  Plus, 
  Trash2, 
  Edit3, 
  Bookmark, 
  ArrowLeft, 
  Check,
  AlertCircle
} from 'lucide-react';
import { formatDuration } from '../utils/formatters.js';

export default function PlanPreviewModal({ 
  plan, 
  goalDescription, 
  durationMinutes, 
  energyLevel, 
  category, 
  onLaunch, 
  onSaveTemplate, 
  onBack,
  isLaunching 
}) {
  const [tasks, setTasks] = useState(plan?.tasks || []);
  const [editingTaskIndex, setEditingTaskIndex] = useState(null);
  const [breakInterval, setBreakInterval] = useState(plan?.recommendedBreakIntervals || 25);
  const [isSavedTemplate, setIsSavedTemplate] = useState(false);

  // Total allocated minutes
  const totalAllocated = tasks.reduce((sum, t) => sum + (Number(t.durationMinutes) || 0), 0);

  const handleTaskChange = (index, field, value) => {
    const updated = [...tasks];
    updated[index] = { ...updated[index], [field]: field === 'durationMinutes' ? Number(value) : value };
    setTasks(updated);
  };

  const handleAddTask = () => {
    const newTask = {
      title: `Micro-Task ${tasks.length + 1}`,
      durationMinutes: 15,
      objective: 'Define execution milestone and actionable output.'
    };
    setTasks([...tasks, newTask]);
    setEditingTaskIndex(tasks.length);
  };

  const handleDeleteTask = (index) => {
    if (tasks.length <= 1) return;
    setTasks(tasks.filter((_, idx) => idx !== index));
    if (editingTaskIndex === index) setEditingTaskIndex(null);
  };

  const handleConfirmLaunch = () => {
    const finalizedPlan = {
      ...plan,
      tasks,
      recommendedBreakIntervals: breakInterval
    };
    onLaunch(finalizedPlan);
  };

  const handleSaveAsTemplate = async () => {
    if (onSaveTemplate) {
      await onSaveTemplate({
        title: goalDescription.slice(0, 40),
        goalDescription,
        durationMinutes: totalAllocated,
        energyLevel,
        category,
        aiPlan: {
          ...plan,
          tasks,
          recommendedBreakIntervals: breakInterval
        }
      });
      setIsSavedTemplate(true);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
              AI Plan Preview
            </span>
            <span className="text-xs text-slate-400 font-mono">
              Total: {totalAllocated}m / {durationMinutes}m target
            </span>
          </div>
          <h2 className="text-xl font-bold text-slate-100 mt-1">
            {goalDescription}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleSaveAsTemplate}
            disabled={isSavedTemplate}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-900 border border-slate-700 hover:bg-slate-800 text-slate-300 transition-colors"
          >
            {isSavedTemplate ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Bookmark className="w-3.5 h-3.5 text-indigo-400" />}
            <span>{isSavedTemplate ? 'Template Saved' : 'Save as Preset'}</span>
          </button>

          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-900 border border-slate-700 hover:bg-slate-800 text-slate-300 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Adjust Inputs</span>
          </button>
        </div>
      </div>

      {/* Plan Summary & Pacing Strategy Card */}
      <div className="p-4 rounded-2xl glass-panel-subtle border border-indigo-500/20 space-y-3">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 mt-0.5">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-slate-100">AI Plan Strategy</h4>
            <p className="text-xs text-slate-300 leading-relaxed mt-0.5">
              {plan?.summary || 'Tailored sequential micro-tasks designed for optimal flow.'}
            </p>
          </div>
        </div>

        {plan?.pacingStrategy && (
          <div className="text-xs text-slate-400 bg-slate-900/60 p-2.5 rounded-xl border border-slate-800">
            <strong className="text-indigo-300 font-semibold">Pacing Strategy:</strong> {plan.pacingStrategy}
          </div>
        )}

        {/* Break recommendation indicator */}
        <div className="flex items-center justify-between pt-1 text-xs text-slate-400 border-t border-slate-800/80">
          <div className="flex items-center gap-1.5">
            <Coffee className="w-3.5 h-3.5 text-emerald-400" />
            <span>Recommended Micro-Break: every</span>
          </div>
          <div className="flex items-center gap-1.5">
            <input
              type="number"
              min={15}
              max={90}
              step={5}
              value={breakInterval}
              onChange={(e) => setBreakInterval(Number(e.target.value))}
              className="w-14 px-2 py-0.5 rounded bg-slate-950 border border-slate-700 text-right font-mono text-cyan-300 focus:outline-none focus:border-indigo-500"
            />
            <span>minutes</span>
          </div>
        </div>
      </div>

      {/* Micro-Tasks Interactive Timeline */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
            <Clock className="w-4 h-4 text-cyan-400" />
            <span>Sequential Micro-Tasks ({tasks.length})</span>
          </h3>
          <button
            type="button"
            onClick={handleAddTask}
            className="flex items-center gap-1 text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition-colors px-2 py-1 rounded-lg bg-indigo-500/10 border border-indigo-500/20"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Step</span>
          </button>
        </div>

        <div className="space-y-2.5">
          {tasks.map((task, idx) => {
            const isEditing = editingTaskIndex === idx;

            return (
              <div
                key={idx}
                className="p-4 rounded-xl glass-panel-subtle border border-slate-800/80 hover:border-slate-700 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
              >
                <div className="flex items-start gap-3 flex-1">
                  <div className="w-7 h-7 rounded-lg bg-indigo-950/80 border border-indigo-500/40 text-cyan-300 font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    0{idx + 1}
                  </div>
                  
                  <div className="flex-1 space-y-1">
                    {isEditing ? (
                      <div className="space-y-2">
                        <input
                          type="text"
                          value={task.title}
                          onChange={(e) => handleTaskChange(idx, 'title', e.target.value)}
                          className="w-full px-2.5 py-1 text-xs rounded bg-slate-950 border border-indigo-500 text-slate-100 focus:outline-none"
                          placeholder="Task title"
                        />
                        <textarea
                          rows={2}
                          value={task.objective}
                          onChange={(e) => handleTaskChange(idx, 'objective', e.target.value)}
                          className="w-full px-2.5 py-1 text-xs rounded bg-slate-950 border border-indigo-500 text-slate-100 focus:outline-none"
                          placeholder="Task objective"
                        />
                      </div>
                    ) : (
                      <>
                        <div className="font-semibold text-sm text-slate-100 flex items-center gap-2">
                          <span>{task.title}</span>
                        </div>
                        <p className="text-xs text-slate-400 leading-relaxed">
                          {task.objective}
                        </p>
                      </>
                    )}
                  </div>
                </div>

                {/* Duration & Actions */}
                <div className="flex items-center gap-2 sm:self-center shrink-0 pl-10 sm:pl-0">
                  <div className="flex items-center gap-1.5 bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-700/80">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <input
                      type="number"
                      min={5}
                      max={180}
                      step={5}
                      value={task.durationMinutes}
                      onChange={(e) => handleTaskChange(idx, 'durationMinutes', e.target.value)}
                      className="w-10 bg-transparent font-mono text-xs font-bold text-cyan-300 text-right focus:outline-none"
                    />
                    <span className="text-[11px] text-slate-400 font-mono">min</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setEditingTaskIndex(isEditing ? null : idx)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
                    title={isEditing ? 'Done Editing' : 'Edit Task'}
                  >
                    {isEditing ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Edit3 className="w-3.5 h-3.5" />}
                  </button>

                  {tasks.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleDeleteTask(idx)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                      title="Delete Step"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Focus tips */}
      {plan?.focusTips && plan.focusTips.length > 0 && (
        <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800/80 space-y-1.5">
          <div className="text-xs font-semibold text-indigo-300 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Focus Protocol:</span>
          </div>
          <ul className="text-xs text-slate-400 space-y-1 pl-4 list-disc">
            {plan.focusTips.map((tip, i) => (
              <li key={i}>{tip}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Launch CTA */}
      <div className="pt-2">
        <button
          type="button"
          onClick={handleConfirmLaunch}
          disabled={isLaunching || tasks.length === 0}
          className="w-full py-4 px-6 rounded-xl font-bold text-base text-white bg-gradient-to-r from-emerald-500 via-indigo-600 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 active:scale-[0.99] transition-all shadow-xl shadow-indigo-600/30 flex items-center justify-center gap-3"
        >
          <Rocket className="w-5 h-5 text-emerald-200 animate-bounce" />
          <span>Launch Active Session Autopilot</span>
        </button>
      </div>
    </div>
  );
}
