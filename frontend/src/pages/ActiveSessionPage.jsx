import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSession } from '../context/SessionContext.jsx';
import api from '../api/client.js';
import ActiveTimerView from '../components/ActiveTimerView.jsx';
import DistractionInterceptorModal from '../components/DistractionInterceptorModal.jsx';
import AmbientSoundBar from '../components/AmbientSoundBar.jsx';
import { Loader2, AlertCircle } from 'lucide-react';

export default function ActiveSessionPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { 
    activeSession, 
    initActiveSession, 
    showDistractionModal, 
    setShowDistractionModal,
    completeSession 
  } = useSession();

  const [loading, setLoading] = useState(!activeSession || activeSession.id !== parseInt(id, 10));
  const [error, setError] = useState(null);

  useEffect(() => {
    const sessionId = parseInt(id, 10);
    if (!activeSession || activeSession.id !== sessionId) {
      loadSession(sessionId);
    }
  }, [id]);

  const loadSession = async (sessionId) => {
    try {
      setLoading(true);
      const res = await api.fetchSessionById(sessionId);
      if (res.session) {
        initActiveSession(res.session, res.logs || []);
      }
    } catch (err) {
      console.error('Failed to load active session:', err);
      setError(err.message || 'Session not found');
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteEarly = async () => {
    await completeSession(navigate);
  };

  if (loading) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center gap-3 text-slate-400">
        <Loader2 className="w-8 h-8 animate-spin text-cyan-400" />
        <span className="font-mono text-xs">Initializing Session Autopilot Environment...</span>
      </div>
    );
  }

  if (error || !activeSession) {
    return (
      <div className="max-w-md mx-auto my-20 p-8 rounded-3xl glass-card text-center space-y-4">
        <AlertCircle className="w-10 h-10 text-rose-400 mx-auto" />
        <h2 className="text-lg font-bold text-white">Session Unavailable</h2>
        <p className="text-xs text-slate-400">{error || 'Could not load active session.'}</p>
        <button
          onClick={() => navigate('/session/new')}
          className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500"
        >
          Start New Session
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 bg-mesh-pattern py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Main Active Timer Cockpit */}
        <ActiveTimerView
          onOpenDistractionModal={() => setShowDistractionModal(true)}
          onCompleteEarly={handleCompleteEarly}
        />

        {/* Ambient Sound Dock */}
        <div className="max-w-2xl mx-auto">
          <AmbientSoundBar />
        </div>

        {/* AI Distraction Interceptor Modal */}
        <DistractionInterceptorModal
          isOpen={showDistractionModal}
          onClose={() => setShowDistractionModal(false)}
        />

      </div>
    </div>
  );
}
