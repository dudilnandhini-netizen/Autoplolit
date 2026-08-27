import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import NewSessionPage from './pages/NewSessionPage.jsx';
import ActiveSessionPage from './pages/ActiveSessionPage.jsx';
import SessionSummaryPage from './pages/SessionSummaryPage.jsx';
import HistoryPage from './pages/HistoryPage.jsx';

export default function App() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white">
      <Navbar />
      <div className="flex-1">
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/session/new" element={<NewSessionPage />} />
          <Route path="/session/active/:id" element={<ActiveSessionPage />} />
          <Route path="/session/summary/:id" element={<SessionSummaryPage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </div>
  );
}
