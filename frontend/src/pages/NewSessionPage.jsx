import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Sparkles, Compass, ArrowLeft } from 'lucide-react';
import api from '../api/client.js';
import { useSession } from '../context/SessionContext.jsx';
import GoalInputForm from '../components/GoalInputForm.jsx';
import PlanPreviewModal from '../components/PlanPreviewModal.jsx';

export default function NewSessionPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { initActiveSession } = useSession();

  const [step, setStep] = useState('input'); // 'input' or 'preview'
  const [formData, setFormData] = useState({
    goalDescription: location.state?.prefillGoal || '',
    durationMinutes: location.state?.prefillDuration || 45,
    energyLevel: 'High Focus',
    category: 'Software Development',
    blockers: ''
  });

  const [generatedPlan, setGeneratedPlan] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isLaunching, setIsLaunching] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  // Generate Plan via Gemini
  const handleGenerate = async (data) => {
    setFormData(data);
    setIsGenerating(true);
    setErrorMessage(null);

    try {
      const res = await api.generatePlan(data);
      setGeneratedPlan(res.plan);
      setStep('preview');
    } catch (err) {
      console.error('Plan generation failed:', err);
      setErrorMessage(err.message || 'Failed to generate plan. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  // Launch Active Session
  const handleLaunchSession = async (finalizedPlan) => {
    setIsLaunching(true);
    setErrorMessage(null);

    try {
      const res = await api.createSession({
        goalDescription: formData.goalDescription,
        durationMinutes: finalizedPlan.tasks.reduce((sum, t) => sum + Number(t.durationMinutes), 0),
        energyLevel: formData.energyLevel,
        category: formData.category,
        status: 'active',
        aiPlan: finalizedPlan
      });

      initActiveSession(res.session);
      navigate(`/session/active/${res.session.id}`);
    } catch (err) {
      console.error('Failed to launch session:', err);
      setErrorMessage(err.message || 'Could not launch session. Please try again.');
      setIsLaunching(false);
    }
  };

  // Save as template preset
  const handleSaveTemplate = async (templateData) => {
    try {
      await api.createTemplate({
        title: templateData.title || formData.goalDescription.slice(0, 40),
        goalDescription: formData.goalDescription,
        durationMinutes: formData.durationMinutes,
        energyLevel: formData.energyLevel,
        category: formData.category,
        icon: 'Sparkles',
        aiPlan: templateData.aiPlan
      });
    } catch (err) {
      console.error('Failed to save template:', err);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 bg-mesh-pattern py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Page Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-semibold">
            <Compass className="w-3.5 h-3.5 text-cyan-400" />
            <span>AI Session Architecture Engine</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            {step === 'input' ? 'Plan Your Focus Session' : 'Review & Tune Autopilot Plan'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 max-w-xl mx-auto">
            {step === 'input' 
              ? 'Tell your AI co-pilot what you want to accomplish. We will deconstruct it into sequential, time-boxed milestones.'
              : 'Review your personalized micro-tasks, tweak durations, and initialize active session mode.'}
          </p>
        </div>

        {/* Error Alert */}
        {errorMessage && (
          <div className="p-4 rounded-2xl bg-rose-950/80 border border-rose-500/40 text-rose-300 text-xs font-semibold flex items-center justify-between">
            <span>{errorMessage}</span>
            <button onClick={() => setErrorMessage(null)} className="text-rose-400 hover:text-white">✕</button>
          </div>
        )}

        {/* Form Container Card */}
        <div className="p-6 sm:p-8 rounded-3xl glass-card border border-indigo-500/20 shadow-2xl">
          {step === 'input' ? (
            <GoalInputForm
              onGenerate={handleGenerate}
              isGenerating={isGenerating}
            />
          ) : (
            <PlanPreviewModal
              plan={generatedPlan}
              goalDescription={formData.goalDescription}
              durationMinutes={formData.durationMinutes}
              energyLevel={formData.energyLevel}
              category={formData.category}
              onLaunch={handleLaunchSession}
              onSaveTemplate={handleSaveTemplate}
              onBack={() => setStep('input')}
              isLaunching={isLaunching}
            />
          )}
        </div>

      </div>
    </div>
  );
}
