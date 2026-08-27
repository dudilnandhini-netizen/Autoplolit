import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Sparkles, 
  Compass, 
  PlusCircle, 
  History, 
  Volume2, 
  VolumeX, 
  PlayCircle, 
  BarChart3,
  Headphones
} from 'lucide-react';
import { useSession } from '../context/SessionContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { formatSeconds } from '../utils/formatters.js';

export default function Navbar() {
  const location = useLocation();
  const { activeSession, timeLeft, isPaused } = useSession();
  const { isMuted, toggleMute, ambientType, setAmbientType } = useTheme();

  const isCurrentActiveSession = activeSession && activeSession.status === 'active';

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800/80 glass-panel">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Logo & Brand */}
        <div className="flex items-center gap-3">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-cyan-400 p-[2px] shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition-transform duration-200">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Compass className="w-5 h-5 text-cyan-400 animate-spin-slow" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-white via-slate-100 to-indigo-200 bg-clip-text text-transparent">
                  Session Autopilot
                </span>
                <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  AI 2.5
                </span>
              </div>
              <p className="text-[11px] text-slate-400 -mt-0.5">Focus & Flow Co-Pilot</p>
            </div>
          </Link>
        </div>

        {/* Live Active Session Indicator Pill */}
        {isCurrentActiveSession && location.pathname !== `/session/active/${activeSession.id}` && (
          <Link
            to={`/session/active/${activeSession.id}`}
            className="flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-indigo-950/80 border border-indigo-500/40 text-indigo-200 text-xs font-medium hover:bg-indigo-900/60 transition-all shadow-lg shadow-indigo-500/10 animate-pulse"
          >
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
            <span>Session in progress: <strong className="font-mono text-cyan-300">{formatSeconds(timeLeft)}</strong></span>
            <PlayCircle className="w-3.5 h-3.5 text-cyan-400 ml-0.5" />
          </Link>
        )}

        {/* Navigation & Controls */}
        <div className="flex items-center gap-2 sm:gap-4">
          <nav className="flex items-center gap-1">
            <Link
              to="/"
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                location.pathname === '/' 
                  ? 'bg-slate-800/80 text-white border border-slate-700/50' 
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
              }`}
            >
              Dashboard
            </Link>

            <Link
              to="/session/new"
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                location.pathname === '/session/new'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
              }`}
            >
              <PlusCircle className="w-4 h-4" />
              <span>New Goal</span>
            </Link>

            <Link
              to="/history"
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                location.pathname === '/history'
                  ? 'bg-slate-800/80 text-white border border-slate-700/50'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
              }`}
            >
              <History className="w-4 h-4" />
              <span className="hidden sm:inline">Archive & Presets</span>
            </Link>
          </nav>

          {/* Sound / Ambient Toggle */}
          <div className="flex items-center gap-1 pl-2 border-l border-slate-800">
            <button
              onClick={toggleMute}
              title={isMuted ? 'Unmute audio cues' : 'Mute audio cues'}
              className={`p-2 rounded-lg text-sm transition-colors ${
                isMuted 
                  ? 'text-slate-500 hover:bg-slate-800' 
                  : 'text-indigo-400 hover:bg-slate-800/80 bg-slate-900/60 border border-indigo-500/20'
              }`}
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>

        </div>

      </div>
    </header>
  );
}
