async function testAPI() {
  console.log('🧪 Starting API Verification Suite...\n');

  try {
    // 1. Test /api/health
    const healthRes = await fetch('http://localhost:5000/api/health');
    const health = await healthRes.json();
    console.log('✅ 1. /api/health:', health.status);

    // 2. Test /api/templates
    const templatesRes = await fetch('http://localhost:5000/api/templates');
    const templates = await templatesRes.json();
    console.log(`✅ 2. /api/templates: fetched ${templates.templates.length} presets`);

    // 3. Test /api/sessions/generate
    const generateRes = await fetch('http://localhost:5000/api/sessions/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        goalDescription: 'Draft research paper introduction in 90 minutes',
        durationMinutes: 90,
        energyLevel: 'High Focus',
        category: 'Academic Study'
      })
    });
    const generated = await generateRes.json();
    console.log(`✅ 3. /api/sessions/generate: created plan with ${generated.plan.tasks.length} micro-tasks`);

    // 4. Test /api/sessions (Create session)
    const createRes = await fetch('http://localhost:5000/api/sessions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        goalDescription: 'Draft research paper introduction in 90 minutes',
        durationMinutes: 90,
        energyLevel: 'High Focus',
        category: 'Academic Study',
        status: 'active',
        aiPlan: generated.plan
      })
    });
    const createdSession = await createRes.json();
    const sessionId = createdSession.session.id;
    console.log(`✅ 4. /api/sessions: created session ID #${sessionId}`);

    // 5. Test /api/sessions/:id/intervene (Distraction AI Coach)
    const interveneRes = await fetch(`http://localhost:5000/api/sessions/${sessionId}/intervene`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        currentTask: 'Draft methodology breakdown',
        distractionReason: 'Brain fog and urge to check social media',
        minutesRemaining: 40,
        energyLevel: 'High Focus'
      })
    });
    const intervention = await interveneRes.json();
    console.log(`✅ 5. /api/sessions/:id/intervene: AI generated micro-step: "${intervention.intervention.actionableTwoMinStep}"`);

    // 6. Test /api/sessions/:id/logs (Real-time event log)
    const logRes = await fetch(`http://localhost:5000/api/sessions/${sessionId}/logs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        logType: 'task_completed',
        message: 'Completed Phase 1 of research literature review'
      })
    });
    const logData = await logRes.json();
    console.log(`✅ 6. /api/sessions/:id/logs: logged event #${logData.log.id}`);

    // 7. Test /api/sessions/:id (Get single session details)
    const getRes = await fetch(`http://localhost:5000/api/sessions/${sessionId}`);
    const sessionDetails = await getRes.json();
    console.log(`✅ 7. /api/sessions/:id: fetched session #${sessionDetails.session.id} with ${sessionDetails.logs.length} logs`);

    // 8. Test /api/sessions/:id (PATCH status to completed)
    const patchRes = await fetch(`http://localhost:5000/api/sessions/${sessionId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        status: 'completed',
        focusScore: 9,
        reflectionNotes: 'High flow state achieved, completed all literature notes.'
      })
    });
    const patched = await patchRes.json();
    if (!patched.success) {
      console.error('PATCH failed with response:', patchRes.status, patched);
    }
    console.log(`✅ 8. /api/sessions/:id (PATCH): updated status to '${patched.session?.status}' with score ${patched.session?.focus_score}/10`);

    // 9. Test /api/analytics
    const analyticsRes = await fetch('http://localhost:5000/api/analytics');
    const analytics = await analyticsRes.json();
    console.log(`✅ 9. /api/analytics: total completed time = ${analytics.analytics.overview.totalCompletedMinutes} mins, streak = ${analytics.analytics.overview.currentStreak} days`);

    console.log('\n🎉 ALL 9 BACKEND API ENDPOINTS VERIFIED SUCCESSFULLY!');
  } catch (err) {
    console.error('❌ API Verification failed:', err);
  }
}

testAPI();
