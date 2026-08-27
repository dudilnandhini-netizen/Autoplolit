import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const apiKey = process.env.GEMINI_API_KEY;
let aiClient = null;

if (apiKey && apiKey.trim() !== '' && apiKey !== 'your_gemini_api_key_here') {
  try {
    aiClient = new GoogleGenAI({ apiKey });
    console.log('✨ Google GenAI SDK initialized successfully with gemini-2.5-flash.');
  } catch (err) {
    console.warn('⚠️ Google GenAI initialization warning:', err.message);
  }
} else {
  console.log('ℹ️ No GEMINI_API_KEY supplied. Running with intelligent AI productivity fallback generator.');
}

const SYSTEM_PROMPT = `You are an elite productivity coach and AI Session Autopilot system. Your job is to analyze user goals, break them down into realistic, time-boxed micro-tasks, and provide real-time psychological and structural guidance to maximize focus and minimize cognitive load. Always return valid JSON matching requested schemas.`;

/**
 * Generates structured micro-task session plan using gemini-2.5-flash or intelligent heuristic fallback
 */
export async function generateSessionPlan({ goal, duration, energy = 'High Focus', category = 'General', blockers = '' }) {
  const durationNum = parseInt(duration, 10) || 45;

  if (aiClient) {
    try {
      const promptText = `Analyze the following user goal: '${goal}', duration: ${durationNum} minutes, energy: ${energy}, category: ${category}${blockers ? `, potential blockers: ${blockers}` : ''}. Break this down into sequential micro-tasks with time allocations, check-in intervals, and focus tips. Total sum of task durationMinutes must equal exactly ${durationNum} minutes.`;

      const response = await aiClient.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: promptText,
        config: {
          systemInstruction: SYSTEM_PROMPT,
          responseMimeType: 'application/json',
          responseSchema: {
            type: 'OBJECT',
            properties: {
              summary: { type: 'STRING' },
              pacingStrategy: { type: 'STRING' },
              focusTips: {
                type: 'ARRAY',
                items: { type: 'STRING' }
              },
              tasks: {
                type: 'ARRAY',
                items: {
                  type: 'OBJECT',
                  properties: {
                    title: { type: 'STRING' },
                    durationMinutes: { type: 'INTEGER' },
                    objective: { type: 'STRING' },
                    checkpoints: {
                      type: 'ARRAY',
                      items: { type: 'STRING' }
                    }
                  },
                  required: ['title', 'durationMinutes', 'objective']
                }
              },
              recommendedBreakIntervals: { type: 'INTEGER' }
            },
            required: ['summary', 'tasks', 'recommendedBreakIntervals']
          }
        }
      });

      const parsed = JSON.parse(response.text.trim());

      // Validate that task durations sum properly
      if (parsed.tasks && Array.isArray(parsed.tasks)) {
        let total = parsed.tasks.reduce((acc, t) => acc + (t.durationMinutes || 0), 0);
        if (total !== durationNum && parsed.tasks.length > 0) {
          const diff = durationNum - total;
          parsed.tasks[parsed.tasks.length - 1].durationMinutes += diff;
        }
        return parsed;
      }
    } catch (err) {
      console.warn('⚠️ Gemini API request encountered an error, activating heuristic fallback:', err.message);
    }
  }

  // Intelligent Heuristic Generator Fallback
  return generateHeuristicPlan({ goal, duration: durationNum, energy, category, blockers });
}

/**
 * Generates real-time AI distraction intervention coaching
 */
export async function generateDistractionIntervention({ goal, currentTask, distractionReason, minutesRemaining, energyLevel }) {
  if (aiClient) {
    try {
      const promptText = `A user is working on goal '${goal}'. Current task: '${currentTask}'. They just hit a distraction/friction blocker: '${distractionReason}'. Energy level: '${energyLevel}'. Remaining time: ${minutesRemaining} minutes. Provide an immediate 2-minute actionable cognitive redirection, psychological reframe, and micro-pacing adjustment.`;

      const response = await aiClient.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: promptText,
        config: {
          systemInstruction: SYSTEM_PROMPT,
          responseMimeType: 'application/json',
          responseSchema: {
            type: 'OBJECT',
            properties: {
              mentalReframe: { type: 'STRING' },
              actionableTwoMinStep: { type: 'STRING' },
              pacingAdjustment: { type: 'STRING' },
              affirmation: { type: 'STRING' }
            },
            required: ['mentalReframe', 'actionableTwoMinStep', 'pacingAdjustment', 'affirmation']
          }
        }
      });

      return JSON.parse(response.text.trim());
    } catch (err) {
      console.warn('⚠️ Gemini intervention error, using heuristic intervention:', err.message);
    }
  }

  return generateHeuristicIntervention({ distractionReason, currentTask, minutesRemaining, energyLevel });
}

/**
 * Generates post-session AI retrospective insights
 */
export async function generateSessionRetrospective({ goal, duration, completedTasks, totalTasks, logs = [], focusScore, reflectionNotes }) {
  if (aiClient) {
    try {
      const promptText = `Analyze completed session for goal: '${goal}'. Planned duration: ${duration} minutes. Completed ${completedTasks} of ${totalTasks} micro-tasks. User focus score rating: ${focusScore}/10. Reflection notes: '${reflectionNotes || 'None'}'. Logs recorded: ${JSON.stringify(logs.slice(-5))}. Generate a structured productivity evaluation, key strengths, friction diagnosis, and high-impact recommendation for their next session.`;

      const response = await aiClient.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: promptText,
        config: {
          systemInstruction: SYSTEM_PROMPT,
          responseMimeType: 'application/json',
          responseSchema: {
            type: 'OBJECT',
            properties: {
              productivityRating: { type: 'STRING' },
              keyWins: {
                type: 'ARRAY',
                items: { type: 'STRING' }
              },
              frictionAnalysis: { type: 'STRING' },
              actionableTakeaway: { type: 'STRING' },
              nextSessionRecommendation: { type: 'STRING' }
            },
            required: ['productivityRating', 'keyWins', 'frictionAnalysis', 'actionableTakeaway', 'nextSessionRecommendation']
          }
        }
      });

      return JSON.parse(response.text.trim());
    } catch (err) {
      console.warn('⚠️ Gemini retrospective error, using heuristic retrospective:', err.message);
    }
  }

  return generateHeuristicRetrospective({ goal, duration, completedTasks, totalTasks, focusScore, reflectionNotes });
}

/* =========================================================================
   HEURISTIC ENGINES (Context-Aware Fallbacks)
   ========================================================================= */

function generateHeuristicPlan({ goal, duration, energy, category, blockers }) {
  const isHighEnergy = energy.includes('High');
  const isLowEnergy = energy.includes('Low');
  const numTasks = duration <= 25 ? 2 : duration <= 60 ? 3 : duration <= 120 ? 4 : 5;
  const breakInterval = isLowEnergy ? 20 : duration > 90 ? 45 : 25;

  const words = goal.toLowerCase();
  let taskTemplates = [];

  if (category === 'Software Development' || words.includes('code') || words.includes('build') || words.includes('bug') || words.includes('api')) {
    taskTemplates = [
      { title: 'Architecture & Boundary Definition', ratio: 0.2, objective: 'Clarify requirements, define data contracts, and establish directory structure.' },
      { title: 'Core Logic & Implementation', ratio: 0.45, objective: 'Develop primary functionality, state handlers, and key algorithms without premature optimization.' },
      { title: 'Edge Case & Error Handling', ratio: 0.2, objective: 'Implement input validation, test boundaries, and handle error states gracefully.' },
      { title: 'Testing, Refactoring & Verification', ratio: 0.15, objective: 'Run automated checks, clean formatting, and confirm end-to-end functionality.' }
    ];
  } else if (category === 'Academic Study' || words.includes('study') || words.includes('read') || words.includes('exam') || words.includes('paper')) {
    taskTemplates = [
      { title: 'Active Skim & Knowledge Retrieval', ratio: 0.25, objective: 'Survey headings, identify central theses, and list key concepts to master.' },
      { title: 'Deep Conceptual Synthesis', ratio: 0.4, objective: 'Read core sections closely, take structured notes, and extract foundational proofs/arguments.' },
      { title: 'Active Recall & Practice Application', ratio: 0.25, objective: 'Test understanding through practice problems, flashcards, or self-explanation.' },
      { title: 'Review & Consolidate Summary Notes', ratio: 0.1, objective: 'Review highlighted points, fill remaining knowledge gaps, and summarize takeaways.' }
    ];
  } else if (category === 'Content Writing' || words.includes('write') || words.includes('draft') || words.includes('essay') || words.includes('article')) {
    taskTemplates = [
      { title: 'Outlining & Thesis Structure', ratio: 0.2, objective: 'Map out the narrative arc, section headings, and key evidence points.' },
      { title: 'Drafting: Core Content Generation', ratio: 0.5, objective: 'Write freely without self-editing to maintain momentum and flow.' },
      { title: 'Substantive Editing & Flow Polish', ratio: 0.2, objective: 'Refine transitions, tighten prose, eliminate fluff, and enhance clarity.' },
      { title: 'Proofreading & Final Polish', ratio: 0.1, objective: 'Check syntax, citations, tone, and formatting consistency.' }
    ];
  } else {
    taskTemplates = [
      { title: 'Preparation & Scope Definition', ratio: 0.2, objective: 'Organize required tools, remove distractions, and define clear completion criteria.' },
      { title: 'Execution Phase 1: High Priority Focus', ratio: 0.4, objective: 'Tackle the heaviest cognitive component of the objective with undivided attention.' },
      { title: 'Execution Phase 2: Refinement & Iteration', ratio: 0.25, objective: 'Address supporting tasks, resolve minor details, and consolidate output.' },
      { title: 'Verification & Final Deliverable Wrap-Up', ratio: 0.15, objective: 'Verify quality against success criteria and organize artifacts.' }
    ];
  }

  // Adjust for requested task count
  let selected = taskTemplates.slice(0, numTasks);
  let totalRatio = selected.reduce((sum, t) => sum + t.ratio, 0);

  let allocatedMinutes = 0;
  const tasks = selected.map((t, idx) => {
    let mins = Math.round((t.ratio / totalRatio) * duration);
    if (mins < 5) mins = 5;
    allocatedMinutes += mins;
    return {
      title: t.title,
      durationMinutes: mins,
      objective: t.objective
    };
  });

  // Adjust last task so total duration equals requested duration exactly
  const diff = duration - tasks.reduce((sum, t) => sum + t.durationMinutes, 0);
  tasks[tasks.length - 1].durationMinutes += diff;

  return {
    summary: `Structured ${duration}-minute session calibrated for ${energy} energy level to accomplish: "${goal}".`,
    pacingStrategy: isHighEnergy
      ? 'High-intensity front-loaded cognitive sprint with minimal transition friction.'
      : 'Gradual ramp-up pacing with micro-checkpoints to sustain motivation and prevent burnout.',
    focusTips: [
      'Close unrelated browser tabs and put phone in another room or on Do Not Disturb.',
      'Commit to the first 2 minutes of the current task without judging output quality.',
      'Log any intrusive thoughts in the distraction interceptor instead of acting on them.'
    ],
    tasks,
    recommendedBreakIntervals: breakInterval
  };
}

function generateHeuristicIntervention({ distractionReason, currentTask, minutesRemaining, energyLevel }) {
  const reasonLower = (distractionReason || '').toLowerCase();

  let mentalReframe = 'Acknowledge the urge without judgment. Distraction is simply your brain seeking quick dopamine when facing cognitive friction.';
  let actionableTwoMinStep = 'Set a timer for 120 seconds. Open your editor and write just 1 single sentence or line of code for the current task.';
  let pacingAdjustment = 'Take 3 deep box-breaths (4s inhale, 4s hold, 4s exhale), then focus exclusively on the next atomic sub-goal.';
  let affirmation = 'Progress beats perfection. One small deliberate step breaks inertia.';

  if (reasonLower.includes('tired') || reasonLower.includes('fatigue') || reasonLower.includes('exhausted') || reasonLower.includes('fog')) {
    mentalReframe = 'Cognitive fatigue is physiological. Forcing high bandwidth will yield diminishing returns; switch to low-friction mechanics.';
    actionableTwoMinStep = 'Stand up, drink a cold glass of water, and stretch your shoulders for 60 seconds before resuming.';
    pacingAdjustment = 'Drop perfectionist standards for this block. Aim for a rough working draft or outline rather than finished polish.';
    affirmation = 'Honoring your energy cadence builds sustainable stamina.';
  } else if (reasonLower.includes('stuck') || reasonLower.includes('hard') || reasonLower.includes('confused') || reasonLower.includes('block')) {
    mentalReframe = 'Feeling stuck is proof of active learning and neural expansion. The obstacle is the actual work.';
    actionableTwoMinStep = 'Rubber-duck the problem: write down a 2-sentence explanation of what you are trying to solve in plain English.';
    pacingAdjustment = 'Deconstruct the blocker into a single prerequisite micro-step.';
    affirmation = 'Every complex problem dissolves under structured deconstruction.';
  } else if (reasonLower.includes('phone') || reasonLower.includes('social') || reasonLower.includes('scroll') || reasonLower.includes('bored')) {
    mentalReframe = 'Boredom is the gateway to deep focus. Dopamine cravings peak within 90 seconds and will subside naturally.';
    actionableTwoMinStep = 'Move your phone out of arm’s reach. Write down the title of your current task on a piece of paper.';
    pacingAdjustment = 'Sprint for just 5 uninterrupted minutes on the current micro-task.';
    affirmation = 'You control your attention. Depth of focus creates exceptional results.';
  }

  return {
    mentalReframe,
    actionableTwoMinStep,
    pacingAdjustment,
    affirmation
  };
}

function generateHeuristicRetrospective({ goal, duration, completedTasks, totalTasks, focusScore, reflectionNotes }) {
  const completionRatio = totalTasks > 0 ? completedTasks / totalTasks : 1;
  const score = focusScore || 8;

  let rating = 'High Velocity Execution';
  if (completionRatio < 0.6 || score < 6) {
    rating = 'Adaptive Growth Session';
  } else if (score >= 9 && completionRatio >= 0.9) {
    rating = 'Peak Flow State Session';
  }

  return {
    productivityRating: rating,
    keyWins: [
      `Maintained continuous session momentum for ${duration} minutes towards "${goal.slice(0, 45)}..."`,
      `Completed ${completedTasks} of ${totalTasks} planned micro-task blocks with structured checkpoints.`,
      `Logged active reflections to build long-term meta-cognitive awareness.`
    ],
    frictionAnalysis: score < 7
      ? 'Friction was detected during intermediate transitions. Consider shortening task blocks or adding intentional 3-minute breather intervals.'
      : 'High focus continuity maintained with minimal cognitive drift.',
    actionableTakeaway: 'Notice how breaking the goal into atomic blocks lowered initiation friction. Keep initial task units under 25 minutes for maximum flow.',
    nextSessionRecommendation: 'Consolidate gains by scheduling the subsequent milestone sprint while contextual memory is still fresh.'
  };
}

export default {
  generateSessionPlan,
  generateDistractionIntervention,
  generateSessionRetrospective
};
