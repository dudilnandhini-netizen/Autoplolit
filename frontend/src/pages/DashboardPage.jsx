import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Sparkles, 
  ArrowRight, 
  Clock, 
  Zap, 
  Flame, 
  Compass, 
  Play, 
  History, 
  CheckCircle2, 
  Plus, 
  SlidersHorizontal,
  ChevronRight,
  TrendingUp,
  BrainCircuit
} from 'lucide-react';
import api from '../api/client.js';
import AnalyticsDashboard from '../components/AnalyticsDashboard.jsx';
import TemplateManager from '../components/TemplateManager.jsx';
import AmbientSoundBar from '../components/AmbientSoundBar.jsx';
import { formatDuration, formatDate, getCategoryBadge, getStatusBadge } from '../utils/formatters.js';

export default function DashboardPage() {
  const navigate = useNavigate();
  const [quickGoal, setQuickGoal] = useState('');
  const [quickDuration, setQuickDuration] = useState(45);
  const [analytics, setAnalytics] = useState(null);
  const [recentSessions, setRecentSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [analyticsRes, sessionsRes] = await Promise.all([
        api.fetchAnalytics(),
        api.fetchSessions({ limit: 5 })
      ]);
      setAnalytics(analyticsRes.analytics);
      setRecentSessions(sessionsRes.sessions || []);
    } catch (err) {
      console.error('Failed to load dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLaunch = (e) => {
    e.preventDefault();
    if (!quickGoal.trim()) return;
    navigate('/session/new', {
      state: {
        prefillGoal: quickGoal,
        prefillDuration: quickDuration
      }
    });
  };

  return (
    <div className="min-h-screen bg-slate-950 bg-mesh-pattern pb-20">
      
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-8 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-semibold animate-pulse-slow">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>AI-Driven Cognitive Pacing & Micro-Task Orchestration</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
            Stop Procrastinating. <br />
            <span className="bg-gradient-to-r from-indigo-400 via-cyan-300 to-emerald-400 bg-clip-text text-transparent">
              Fly in Deep Focus Autopilot.
            </span>
          </h1>

          <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Enter your high-level objective. Gemini 2.5 Flash breaks it into timed micro-tasks, monitors active pacing, and intercepts distractions in real time.
          </p>

          {/* Quick-Launch Command Bar */}
          <form
            onSubmit={handleQuickLaunch}
            className="mt-6 p-2 rounded-2xl glass-card border border-indigo-500/30 shadow-2xl shadow-indigo-500/15 max-w-2xl mx-auto flex flex-col sm:flex-row items-center gap-2"
          >
            <div className="flex-1 w-full relative">
              <input
                type="text"
                value={quickGoal}
                onChange={(e) => setQuickGoal(e.target.value)}
                placeholder="What is your focus goal right now? (e.g. Draft research thesis intro...)"
                className="w-full pl-4 pr-3 py-3 rounded-xl bg-transparent text-slate-100 placeholder-slate-500 text-sm focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
              <select
                value={quickDuration}
                onChange={(e) => setQuickDuration(Number(e.target.value))}
                className="py-2.5 px-3 rounded-xl bg-slate-900 border border-slate-700 text-xs font-mono font-bold text-cyan-300 focus:outline-none"
              >
                <option value={25}>25 mins</option>
                <option value={45}>45 mins</option>
                <option value={60}>60 mins</option>
                <option value={90}>90 mins</option>
                <option value={120}>120 mins</option>
              </select>

              <button
                type="submit"
                disabled={!quickGoal.trim()}
                className="w-full sm:w-auto py-2.5 px-5 rounded-xl font-bold text-xs text-white bg-gradient-to-r from-indigo-600 to-cyan-500 hover:from-indigo-500 hover:to-cyan-400 active:scale-95 transition-all shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <span>Deconstruct</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>

        </div>
      </section>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        
        {/* Analytics Section */}
        {analytics && <AnalyticsDashboard analytics={analytics} />}

        {/* Ambient Sound Dock */}
        <AmbientSoundBar />

        {/* Templates & Preset Workflows */}
        <TemplateManager />

        {/* Recent Sessions Archive Table */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <History className="w-4 h-4 text-cyan-400" />
                <span>Recent Focus Sessions</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Review your recent execution logs and reflections
              </p>
            </div>

            <Link
              to="/history"
              className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition-colors"
            >
              <span>View All History</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="space-y-2.5">
            {recentSessions.length === 0 ? (
              <div className="p-8 rounded-2xl glass-card text-center space-y-3">
                <BrainCircuit className="w-8 h-8 text-slate-600 mx-auto" />
                <p className="text-sm text-slate-400">No sessions logged yet. Launch your first autopilot sprint above!</p>
                <Link
                  to="/session/new"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 transition-all shadow-md shadow-indigo-600/30"
                >
                  <Plus className="w-4 h-4" />
                  <span>Start New Session</span>
                </Link>
              </div>
            ) : (
              recentSessions.map((session) => {
                const statusBadge = getStatusBadge(session.status);
                const categoryBadge = getCategoryBadge(session.category);
                const plan = typeof session.ai_plan === 'string' ? JSON.parse(session.ai_plan) : session.ai_plan;
                const taskCount = plan?.tasks?.length || 0;

                return (
                  <div
                    key={session.id}
                    className="p-4 rounded-2xl glass-card flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-slate-700 transition-all"
                  >
                    <div className="space-y-1.5 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${statusBadge.bg} ${statusBadge.text} ${statusBadge.border}`}>
                          {statusBadge.label}
                        </span>

                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${categoryBadge.bg} ${categoryBadge.text} ${categoryBadge.border}`}>
                          {categoryBadge.label}
                        </span>

                        <span className="text-xs text-slate-500 font-mono">
                          {formatDate(session.created_at)}
                        </span>
                      </div>

                      <h4 className="font-bold text-sm text-slate-100 line-clamp-1">
                        {session.goal_description}
                      </h4>

                      <div className="flex items-center gap-3 text-xs text-slate-400 font-mono">
                        <span>{session.duration_minutes} mins</span>
                        <span>•</span>
                        <span>{taskCount} micro-tasks</span>
                        {session.focus_score && (
                          <>
                            <span>•</span>
                            <span className="text-cyan-300 font-bold">Focus: {session.focus_score}/10</span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                      {session.status === 'active' ? (
                        <Link
                          to={`/session/active/${session.id}`}
                          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 transition-all shadow-md shadow-indigo-600/20"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                          <span>Resume Session</span>
                        </Link>
                      ) : (
                        <Link
                          to={`/session/summary/${session.id}`}
                          className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-300 bg-slate-900 border border-slate-700 hover:bg-slate-800 transition-colors"
                        >
                          <span>Review Summary</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </Link>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

      </main>

    </div>
  );
}
