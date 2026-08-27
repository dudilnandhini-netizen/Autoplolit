import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  History, 
  Search, 
  Filter, 
  Play, 
  Trash2, 
  Download, 
  ChevronRight, 
  CheckCircle2, 
  Clock, 
  Flame, 
  Sparkles, 
  FolderKanban, 
  Bookmark, 
  X, 
  Activity,
  Layers
} from 'lucide-react';
import api from '../api/client.js';
import TemplateManager from '../components/TemplateManager.jsx';
import { formatDuration, formatDate, getCategoryBadge, getStatusBadge } from '../utils/formatters.js';

export default function HistoryPage() {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [selectedSession, setSelectedSession] = useState(null);
  const [sessionLogs, setSessionLogs] = useState([]);
  const [activeTab, setActiveTab] = useState('sessions'); // 'sessions' or 'templates'

  useEffect(() => {
    loadSessions();
  }, []);

  const loadSessions = async () => {
    try {
      setLoading(true);
      const res = await api.fetchSessions();
      setSessions(res.sessions || []);
    } catch (err) {
      console.error('Failed to load sessions:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDetail = async (session) => {
    setSelectedSession(session);
    try {
      const res = await api.fetchSessionById(session.id);
      setSessionLogs(res.logs || []);
    } catch (e) {
      setSessionLogs([]);
    }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Delete this session record?')) return;
    try {
      await api.deleteSession(id);
      setSessions(prev => prev.filter(s => s.id !== id));
      if (selectedSession?.id === id) setSelectedSession(null);
    } catch (err) {
      console.error('Failed to delete session:', err);
    }
  };

  const handleReRun = (session) => {
    const plan = typeof session.ai_plan === 'string' ? JSON.parse(session.ai_plan) : session.ai_plan;
    navigate('/session/new', {
      state: {
        prefillGoal: session.goal_description,
        prefillDuration: session.duration_minutes
      }
    });
  };

  const handleExportJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(sessions, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `session_autopilot_export_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Filter logic
  const filteredSessions = sessions.filter(s => {
    const matchesSearch = s.goal_description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || s.status === statusFilter;
    const matchesCategory = categoryFilter === 'all' || s.category === categoryFilter;
    return matchesSearch && matchesStatus && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-slate-950 bg-mesh-pattern py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-semibold mb-2">
              <History className="w-3.5 h-3.5 text-cyan-400" />
              <span>Session Archive & Templates</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
              Focus History & Preset Vault
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportJSON}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-900 border border-slate-700 hover:bg-slate-800 text-slate-300 transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-indigo-400" />
              <span>Export JSON</span>
            </button>

            <Link
              to="/session/new"
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 transition-all shadow-md shadow-indigo-600/20"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>New Session</span>
            </Link>
          </div>
        </div>

        {/* View Toggle Tabs */}
        <div className="flex items-center gap-2 p-1.5 bg-slate-900/80 rounded-2xl border border-slate-800 max-w-sm">
          <button
            type="button"
            onClick={() => setActiveTab('sessions')}
            className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
              activeTab === 'sessions' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>Past Sessions ({sessions.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('templates')}
            className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
              activeTab === 'templates' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>Saved Presets</span>
          </button>
        </div>

        {activeTab === 'templates' ? (
          <TemplateManager />
        ) : (
          <div className="space-y-6">
            
            {/* Search and Filters Bar */}
            <div className="p-4 rounded-2xl glass-card flex flex-col md:flex-row items-center gap-3">
              <div className="flex-1 w-full relative">
                <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search past goals or topics..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900/90 border border-slate-700/80 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center gap-2 w-full md:w-auto">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="py-2.5 px-3 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-300 focus:outline-none"
                >
                  <option value="all">All Statuses</option>
                  <option value="completed">Completed</option>
                  <option value="active">In Progress</option>
                  <option value="abandoned">Ended Early</option>
                </select>

                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="py-2.5 px-3 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-300 focus:outline-none"
                >
                  <option value="all">All Domains</option>
                  <option value="Software Development">Software Dev</option>
                  <option value="Academic Study">Academic Study</option>
                  <option value="Content Writing">Writing</option>
                  <option value="Strategic Planning">Strategy</option>
                  <option value="Administrative Work">Admin</option>
                </select>
              </div>
            </div>

            {/* Session Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredSessions.length === 0 ? (
                <div className="col-span-full py-16 text-center text-slate-500 text-xs font-mono">
                  No matching sessions found in archive.
                </div>
              ) : (
                filteredSessions.map((s) => {
                  const statusBadge = getStatusBadge(s.status);
                  const catBadge = getCategoryBadge(s.category);
                  const plan = typeof s.ai_plan === 'string' ? JSON.parse(s.ai_plan) : s.ai_plan;
                  const taskCount = plan?.tasks?.length || 0;
                  const completedTasks = plan?.tasks?.filter(t => t.completed)?.length || 0;

                  return (
                    <div
                      key={s.id}
                      onClick={() => handleOpenDetail(s)}
                      className="p-5 rounded-3xl glass-card border border-slate-800/80 hover:border-indigo-500/40 transition-all cursor-pointer flex flex-col justify-between group space-y-4"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${statusBadge.bg} ${statusBadge.text} ${statusBadge.border}`}>
                            {statusBadge.label}
                          </span>

                          <span className="text-[11px] font-mono text-slate-400">
                            {formatDate(s.created_at)}
                          </span>
                        </div>

                        <h3 className="font-bold text-sm text-slate-100 group-hover:text-cyan-300 transition-colors line-clamp-2">
                          {s.goal_description}
                        </h3>

                        <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] text-slate-400">
                          <span className={`px-2 py-0.5 rounded-md border ${catBadge.bg} ${catBadge.text} ${catBadge.border}`}>
                            {catBadge.label}
                          </span>
                          <span>•</span>
                          <span className="font-mono">{s.duration_minutes}m</span>
                          <span>•</span>
                          <span>{completedTasks}/{taskCount} tasks</span>
                        </div>

                        {s.reflection_notes && (
                          <p className="text-xs text-slate-400 italic bg-slate-900/60 p-2.5 rounded-xl border border-slate-800/80 line-clamp-2">
                            "{s.reflection_notes}"
                          </p>
                        )}
                      </div>

                      <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          {s.focus_score && (
                            <span className="text-xs font-mono font-bold text-cyan-300 bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-500/30">
                              Score: {s.focus_score}/10
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleReRun(s);
                            }}
                            className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-cyan-300 transition-colors"
                            title="Re-run Session Goal"
                          >
                            <Play className="w-3.5 h-3.5 fill-current" />
                          </button>

                          <button
                            type="button"
                            onClick={(e) => handleDelete(s.id, e)}
                            className="p-2 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                            title="Delete Record"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

          </div>
        )}

        {/* Detailed Session Drawer Modal */}
        {selectedSession && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
            <div className="w-full max-w-2xl bg-slate-900 border border-slate-700/80 rounded-3xl p-6 sm:p-8 shadow-2xl max-h-[90vh] overflow-y-auto relative space-y-6">
              
              <button
                type="button"
                onClick={() => setSelectedSession(null)}
                className="absolute top-6 right-6 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full border ${getStatusBadge(selectedSession.status).bg} ${getStatusBadge(selectedSession.status).text} ${getStatusBadge(selectedSession.status).border}`}>
                    {getStatusBadge(selectedSession.status).label}
                  </span>
                  <span className="text-xs text-slate-400 font-mono">
                    {formatDate(selectedSession.created_at)}
                  </span>
                </div>
                <h2 className="text-xl font-bold text-white">
                  {selectedSession.goal_description}
                </h2>
              </div>

              {/* Plan Summary */}
              {(() => {
                const plan = typeof selectedSession.ai_plan === 'string' ? JSON.parse(selectedSession.ai_plan) : selectedSession.ai_plan;
                const tasks = plan.tasks || [];

                return (
                  <div className="space-y-4">
                    <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2">
                      <div className="text-xs font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4" />
                        <span>AI Plan Strategy</span>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {plan.summary}
                      </p>
                    </div>

                    <div className="space-y-2">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        Micro-Tasks Breakdown
                      </h4>
                      <div className="space-y-2">
                        {tasks.map((task, idx) => (
                          <div
                            key={idx}
                            className="p-3 rounded-xl bg-slate-950/40 border border-slate-800 flex items-start justify-between gap-3 text-xs"
                          >
                            <div className="space-y-0.5">
                              <div className="font-semibold text-slate-200 flex items-center gap-2">
                                {task.completed ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <div className="w-3.5 h-3.5 rounded-full border border-slate-600" />}
                                <span>{task.title}</span>
                              </div>
                              <p className="text-slate-400 text-[11px] pl-5.5">{task.objective}</p>
                            </div>
                            <span className="font-mono text-cyan-300 text-[11px] shrink-0">{task.durationMinutes}m</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Interaction Logs */}
                    {sessionLogs.length > 0 && (
                      <div className="space-y-2 pt-2 border-t border-slate-800">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                          <Activity className="w-3.5 h-3.5 text-indigo-400" />
                          <span>Session Activity & Distraction Interventions</span>
                        </h4>
                        <div className="space-y-1.5 max-h-40 overflow-y-auto">
                          {sessionLogs.map((log, i) => (
                            <div key={i} className="p-2 rounded-lg bg-slate-950/60 border border-slate-800/80 text-[11px] text-slate-300">
                              <span className="font-mono text-cyan-400 uppercase font-bold mr-2">[{log.log_type}]</span>
                              <span>{log.message}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}

              <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => handleReRun(selectedSession)}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 transition-all shadow-md"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Re-launch This Session</span>
                </button>

                <Link
                  to={`/session/summary/${selectedSession.id}`}
                  className="text-xs font-semibold text-cyan-400 hover:text-cyan-300"
                >
                  Open Full Summary View →
                </Link>
              </div>

            </div>
          </div>
        )}

      </div>
    </div>
  );
}
