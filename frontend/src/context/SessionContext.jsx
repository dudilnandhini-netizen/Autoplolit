import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client.js';
import soundEngine from '../utils/soundEngine.js';

const SessionContext = createContext();

export function SessionProvider({ children }) {
  const [activeSession, setActiveSession] = useState(null);
  const [logs, setLogs] = useState([]);
  const [currentTaskIndex, setCurrentTaskIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0); // in seconds
  const [isPaused, setIsPaused] = useState(false);
  const [isBreakMode, setIsBreakMode] = useState(false);
  const [breakTimeLeft, setBreakTimeLeft] = useState(0);
  const [showDistractionModal, setShowDistractionModal] = useState(false);
  const [isIntervening, setIsIntervening] = useState(false);
  const [lastIntervention, setLastIntervention] = useState(null);
  const [checkInPrompt, setCheckInPrompt] = useState(null);

  const timerRef = useRef(null);
  const checkInIntervalRef = useRef(0);

  // Initialize or resume session
  const initActiveSession = (sessionData, initialLogs = []) => {
    setActiveSession(sessionData);
    setLogs(initialLogs);

    const plan = typeof sessionData.ai_plan === 'string' ? JSON.parse(sessionData.ai_plan) : sessionData.ai_plan;
    const tasks = plan.tasks || [];
    
    // Find first uncompleted task
    const firstUnfinishedIndex = tasks.findIndex(t => !t.completed);
    const targetIndex = firstUnfinishedIndex !== -1 ? firstUnfinishedIndex : 0;
    setCurrentTaskIndex(targetIndex);

    // If starting fresh or restoring
    const taskMinutes = tasks[targetIndex] ? tasks[targetIndex].durationMinutes : sessionData.duration_minutes;
    setTimeLeft(taskMinutes * 60);
    setIsPaused(false);
    setIsBreakMode(false);
  };

  // Timer Tick Effect
  useEffect(() => {
    if (!activeSession || isPaused || activeSession.status !== 'active') {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    timerRef.current = setInterval(() => {
      if (isBreakMode) {
        setBreakTimeLeft((prev) => {
          if (prev <= 1) {
            // Break finished!
            soundEngine.playTimerChime();
            setIsBreakMode(false);
            return 0;
          }
          return prev - 1;
        });
      } else {
        setTimeLeft((prev) => {
          // Check-in interval counter
          checkInIntervalRef.current += 1;
          if (checkInIntervalRef.current >= 900) { // Every 15 minutes
            checkInIntervalRef.current = 0;
            triggerCheckInPrompt();
          }

          if (prev <= 1) {
            // Task time ended!
            handleCurrentTaskTimeEnd();
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [activeSession, isPaused, isBreakMode, currentTaskIndex]);

  // When task countdown hits 0
  const handleCurrentTaskTimeEnd = () => {
    soundEngine.playTimerChime();
    const plan = typeof activeSession.ai_plan === 'string' ? JSON.parse(activeSession.ai_plan) : activeSession.ai_plan;
    const tasks = plan.tasks || [];

    // Trigger AI break or next task
    if (currentTaskIndex < tasks.length - 1) {
      const nextIdx = currentTaskIndex + 1;
      const breakMins = 5;
      setIsBreakMode(true);
      setBreakTimeLeft(breakMins * 60);

      // Advance task index
      setCurrentTaskIndex(nextIdx);
      const nextTask = tasks[nextIdx];
      setTimeLeft(nextTask.durationMinutes * 60);

      api.createLog(activeSession.id, {
        logType: 'check_in',
        message: `Completed time block for "${tasks[currentTaskIndex].title}". Starting 5m recharge break before "${nextTask.title}".`
      }).then(res => setLogs(prev => [...prev, res.log])).catch(() => {});
    } else {
      // Completed all tasks!
      soundEngine.playTimerChime();
    }
  };

  const triggerCheckInPrompt = () => {
    soundEngine.playIntervalBell();
    const prompts = [
      "AI Autopilot Check-in: Are you in flow or experiencing friction?",
      "Pacing Check: How is your cognitive energy holding up?",
      "Mid-session alignment: Still on track with the current micro-objective?"
    ];
    const chosen = prompts[Math.floor(Math.random() * prompts.length)];
    setCheckInPrompt(chosen);

    api.createLog(activeSession.id, {
      logType: 'check_in',
      message: chosen
    }).then(res => setLogs(prev => [...prev, res.log])).catch(() => {});
  };

  const dismissCheckInPrompt = () => {
    setCheckInPrompt(null);
  };

  // Toggle Play / Pause
  const togglePause = async () => {
    if (!activeSession) return;
    const nextState = !isPaused;
    setIsPaused(nextState);
    soundEngine.playClick();

    try {
      const res = await api.createLog(activeSession.id, {
        logType: nextState ? 'pause' : 'resume',
        message: nextState ? 'Session paused by user' : 'Session resumed'
      });
      setLogs(prev => [...prev, res.log]);
    } catch (e) {
      console.warn('Log error:', e.message);
    }
  };

  // Add extra time to current micro-task
  const addTime = (minutes = 5) => {
    soundEngine.playClick();
    setTimeLeft(prev => prev + minutes * 60);
    if (activeSession) {
      api.createLog(activeSession.id, {
        logType: 'note',
        message: `Added +${minutes} minutes to current micro-task.`
      }).then(res => setLogs(prev => [...prev, res.log])).catch(() => {});
    }
  };

  // Switch to specific task in plan
  const selectTask = (index) => {
    if (!activeSession) return;
    const plan = typeof activeSession.ai_plan === 'string' ? JSON.parse(activeSession.ai_plan) : activeSession.ai_plan;
    const tasks = plan.tasks || [];
    if (index >= 0 && index < tasks.length) {
      setCurrentTaskIndex(index);
      setTimeLeft(tasks[index].durationMinutes * 60);
      setIsBreakMode(false);
      soundEngine.playClick();
    }
  };

  // Toggle task completed checkbox
  const toggleTaskCompleted = async (index) => {
    if (!activeSession) return;
    soundEngine.playClick();

    const plan = typeof activeSession.ai_plan === 'string' ? JSON.parse(activeSession.ai_plan) : JSON.parse(JSON.stringify(activeSession.ai_plan));
    const tasks = plan.tasks || [];
    if (tasks[index]) {
      const isNowDone = !tasks[index].completed;
      tasks[index].completed = isNowDone;
      plan.tasks = tasks;

      const updatedSession = { ...activeSession, ai_plan: plan };
      setActiveSession(updatedSession);

      try {
        await api.updateSession(activeSession.id, { aiPlan: plan });
        const logRes = await api.createLog(activeSession.id, {
          logType: 'task_completed',
          message: isNowDone ? `Marked "${tasks[index].title}" as completed! 🎉` : `Reopened "${tasks[index].title}"`
        });
        setLogs(prev => [...prev, logRes.log]);
      } catch (err) {
        console.error('Failed to sync task toggle:', err);
      }
    }
  };

  // Trigger Distraction Interceptor AI Coach
  const reportDistraction = async (reason) => {
    if (!activeSession) return;
    setIsIntervening(true);
    soundEngine.playInterventionCue();

    try {
      const plan = typeof activeSession.ai_plan === 'string' ? JSON.parse(activeSession.ai_plan) : activeSession.ai_plan;
      const tasks = plan.tasks || [];
      const currentTaskTitle = tasks[currentTaskIndex] ? tasks[currentTaskIndex].title : activeSession.goal_description;

      const res = await api.requestIntervention(activeSession.id, {
        currentTask: currentTaskTitle,
        distractionReason: reason,
        minutesRemaining: Math.ceil(timeLeft / 60),
        energyLevel: activeSession.energy_level
      });

      setLastIntervention(res.intervention);
      // Fetch latest logs
      const updated = await api.fetchSessionById(activeSession.id);
      setLogs(updated.logs || []);
    } catch (err) {
      console.error('Intervention error:', err);
    } finally {
      setIsIntervening(false);
    }
  };

  // Finish session
  const completeSession = async (navigate) => {
    if (!activeSession) return;
    soundEngine.playTimerChime();

    try {
      await api.updateSession(activeSession.id, { status: 'completed' });
      setActiveSession(prev => ({ ...prev, status: 'completed' }));
      if (navigate) {
        navigate(`/session/summary/${activeSession.id}`);
      }
    } catch (err) {
      console.error('Failed to complete session:', err);
    }
  };

  // Abandon session
  const abandonSession = async (navigate) => {
    if (!activeSession) return;
    try {
      await api.updateSession(activeSession.id, { status: 'abandoned' });
      setActiveSession(null);
      if (navigate) {
        navigate('/history');
      }
    } catch (err) {
      console.error('Failed to abandon session:', err);
    }
  };

  return (
    <SessionContext.Provider
      value={{
        activeSession,
        logs,
        currentTaskIndex,
        timeLeft,
        isPaused,
        isBreakMode,
        breakTimeLeft,
        showDistractionModal,
        setShowDistractionModal,
        isIntervening,
        lastIntervention,
        setLastIntervention,
        checkInPrompt,
        initActiveSession,
        togglePause,
        addTime,
        selectTask,
        toggleTaskCompleted,
        reportDistraction,
        dismissCheckInPrompt,
        completeSession,
        abandonSession
      }}
    >
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  return useContext(SessionContext);
}

export default SessionContext;
