import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { 
  Trophy, 
  Sparkles, 
  Clock, 
  CheckCircle2, 
  Star, 
  BookOpen, 
  Target, 
  ArrowRight, 
  TrendingUp, 
  Loader2, 
  Save, 
  RotateCcw,
  Zap,
  Activity,
  Award
} from 'lucide-react';
import api from '../api/client.js';
import { formatDuration, formatDate, getCategoryBadge } from '../utils/formatters.js';

export default function SessionSummaryPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [session, setSession] = useState(null);
  const [logs, setLogs] = useState([]);
  const [focusScore, setFocusScore] = useState(9);
  const [reflectionNotes, setReflectionNotes] = useState('');
  const [retrospective, setRetrospective] = useState(null);
  const [isGeneratingRetro, setIsGeneratingRetro] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Confetti celebration
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch (e) {
      // ignore
    }

    loadSessionData();
  }, [id]);

  const loadSessionData = async () => {
    try {
      setLoading(true);
      const res = await api.fetchSessionById(id);
      setSession(res.session);
      setLogs(res.logs || []);
      if (res.session.focus_score) setFocusScore(res.session.focus_score);
      if (res.session.reflection_notes) setReflectionNotes(res.session.reflection_notes);

      // Auto-trigger retrospective evaluation
      generateRetrospective(res.session, res.logs || []);
    } catch (err) {
      console.error('Failed to load session summary:', err);
    } finally {
      setLoading(false);
    }
  };

  const generateRetrospective = async (sessionData, logList) => {
    try {
      setIsGeneratingRetro(true);
      const res = await api.fetchRetrospective(id, {
        focusScore: sessionData.focus_score || 9,
        reflectionNotes: sessionData.reflection_notes || ''
      });
      setRetrospective(res.retrospective);
    } catch (err) {
      console.warn('Retrospective generation warning:', err);
    } finally {
      setIsGeneratingRetro(false);
    }
  };

  const handleSaveReflection = async () => {
    try {
      setIsSaving(true);
      await api.updateSession(id, {
        focusScore: Number(focusScore),
        reflectionNotes
      });
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 3000);
    } catch (err) {
      console.error('Failed to save reflection:', err);
    } finally {
      setIsSaving(false);
    }
  };

  if (loading || !session) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center gap-3 text-slate-400">
        <Loader2 className="w-8 h-8 animate-spin text-cyan-400" />
        <span className="font-mono text-xs">Computing Session Performance Analytics...</span>
      </div>
    );
  }

  const plan = typeof session.ai_plan === 'string' ? JSON.parse(session.ai_plan) : session.ai_plan;
  const tasks = plan.tasks || [];
  const completedTasksCount = tasks.filter(t => t.completed).length;

  return (
    <div className="min-h-screen bg-slate-950 bg-mesh-pattern py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Celebration Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-gradient-to-tr from-amber-500/20 to-indigo-500/20 border border-amber-500/40 text-amber-300 shadow-xl shadow-amber-500/10">
            <Trophy className="w-8 h-8 animate-bounce" />
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Session Completed! 🎉
          </h1>
          <p className="text-sm text-slate-300 max-w-xl mx-auto">
            You successfully completed your timed focus sprint for <strong className="text-cyan-300 font-semibold">"{session.goal_description}"</strong>.
          </p>
        </div>

        {/* High-Level Overview Stats Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-3xl glass-card">
          <div className="text-center p-3">
            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Duration</div>
            <div className="font-mono text-xl sm:text-2xl font-bold text-cyan-300 mt-1">
              {session.duration_minutes}m
            </div>
          </div>

          <div className="text-center p-3 border-l border-slate-800">
            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Tasks Completed</div>
            <div className="font-mono text-xl sm:text-2xl font-bold text-emerald-400 mt-1">
              {completedTasksCount} / {tasks.length}
            </div>
          </div>

          <div className="text-center p-3 border-l border-slate-800">
            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Energy Caliber</div>
            <div className="text-sm font-bold text-amber-400 mt-2 truncate">
              {session.energy_level}
            </div>
          </div>

          <div className="text-center p-3 border-l border-slate-800">
            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Domain</div>
            <div className="text-sm font-bold text-indigo-300 mt-2 truncate">
              {session.category || 'General'}
            </div>
          </div>
        </div>

        {/* AI Retrospective Takeaways Card */}
        <div className="p-6 sm:p-8 rounded-3xl glass-card border border-indigo-500/30 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-indigo-500/10 text-cyan-400 border border-indigo-500/20">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <span>Gemini 2.5 Flash Retrospective Evaluation</span>
                </h3>
                <p className="text-xs text-slate-400">
                  Automated cognitive debrief and momentum analysis
                </p>
              </div>
            </div>

            {retrospective?.productivityRating && (
              <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs font-bold font-mono">
                <Award className="w-3.5 h-3.5" />
                {retrospective.productivityRating}
              </span>
            )}
          </div>

          {isGeneratingRetro ? (
            <div className="py-8 flex flex-col items-center justify-center gap-2 text-slate-400">
              <Loader2 className="w-6 h-6 animate-spin text-cyan-400" />
              <span className="text-xs font-mono">Synthesizing session metrics with Gemini...</span>
            </div>
          ) : retrospective ? (
            <div className="space-y-4 text-xs sm:text-sm">
              
              {/* Key Wins */}
              {retrospective.keyWins && retrospective.keyWins.length > 0 && (
                <div className="space-y-2">
                  <div className="font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5 text-xs">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Key Momentum Wins:</span>
                  </div>
                  <ul className="space-y-1.5 pl-5 list-disc text-slate-300 leading-relaxed">
                    {retrospective.keyWins.map((win, i) => (
                      <li key={i}>{win}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Friction Analysis */}
              {retrospective.frictionAnalysis && (
                <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-1">
                  <div className="font-bold text-amber-400 uppercase tracking-wider text-xs">
                    Friction & Resistance Diagnostic:
                  </div>
                  <p className="text-slate-300 leading-relaxed">
                    {retrospective.frictionAnalysis}
                  </p>
                </div>
              )}

              {/* Actionable Takeaway */}
              {retrospective.actionableTakeaway && (
                <div className="p-4 rounded-xl bg-indigo-950/40 border border-indigo-500/30 space-y-1">
                  <div className="font-bold text-cyan-300 uppercase tracking-wider text-xs flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5" />
                    <span>Actionable Takeaway for Flow:</span>
                  </div>
                  <p className="text-slate-200 font-medium leading-relaxed">
                    {retrospective.actionableTakeaway}
                  </p>
                </div>
              )}

            </div>
          ) : (
            <p className="text-xs text-slate-400">Retrospective analysis recorded.</p>
          )}
        </div>

        {/* Interactive Focus Score Rating & Reflection Notes Form */}
        <div className="p-6 sm:p-8 rounded-3xl glass-card space-y-6">
          <div className="space-y-2">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Star className="w-4 h-4 text-amber-400" />
              <span>Self-Rated Focus Score (1 to 10)</span>
            </h3>
            <p className="text-xs text-slate-400">
              How immersed and present did you feel during this session?
            </p>

            <div className="flex items-center gap-2 pt-2">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((score) => (
                <button
                  key={score}
                  type="button"
                  onClick={() => setFocusScore(score)}
                  className={`flex-1 py-2.5 rounded-xl text-xs sm:text-sm font-bold font-mono transition-all ${
                    focusScore === score
                      ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 ring-2 ring-cyan-400 scale-105'
                      : 'bg-slate-900 text-slate-400 border border-slate-800 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  {score}
                </button>
              ))}
            </div>
          </div>

          {/* Reflection Journal */}
          <div className="space-y-2 pt-2 border-t border-slate-800">
            <label className="block text-sm font-bold text-white">
              Reflection Notes & Meta-Cognitive Insights
            </label>
            <textarea
              rows={3}
              value={reflectionNotes}
              onChange={(e) => setReflectionNotes(e.target.value)}
              placeholder="What worked well? What caused resistance or distraction? What is next?..."
              className="w-full px-4 py-3 rounded-xl bg-slate-900/90 border border-slate-700 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={handleSaveReflection}
              disabled={isSaving}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 transition-all shadow-md shadow-indigo-600/20"
            >
              {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>{isSaved ? 'Saved Successfully! ✓' : 'Save Reflection'}</span>
            </button>

            <Link
              to="/"
              className="flex items-center gap-1.5 text-xs font-semibold text-cyan-400 hover:text-cyan-300 transition-colors"
            >
              <span>Back to Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Bottom Navigation CTA */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4">
          <Link
            to="/history"
            className="w-full sm:w-auto text-center px-6 py-3 rounded-2xl text-xs font-semibold bg-slate-900 border border-slate-700 hover:bg-slate-800 text-slate-200 transition-colors"
          >
            View Session in Archive
          </Link>

          <Link
            to="/session/new"
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 rounded-2xl text-xs font-bold text-white bg-gradient-to-r from-indigo-600 to-cyan-500 hover:from-indigo-500 hover:to-cyan-400 transition-all shadow-xl shadow-indigo-600/20"
          >
            <Sparkles className="w-4 h-4" />
            <span>Launch Another Autopilot Session</span>
          </Link>
        </div>

      </div>
    </div>
  );
}
