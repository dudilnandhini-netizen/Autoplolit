-- ==========================================================
-- Session Autopilot - Supabase PostgreSQL Schema
-- ==========================================================

-- 1. Enable UUID Extension (if needed)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Users Table
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(100) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Sessions Table
CREATE TABLE IF NOT EXISTS sessions (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(id) ON DELETE CASCADE,
    goal_description TEXT NOT NULL,
    duration_minutes INT NOT NULL,
    energy_level VARCHAR(50) NOT NULL,
    category VARCHAR(50) DEFAULT 'General',
    status VARCHAR(50) DEFAULT 'planned',
    ai_plan JSONB NOT NULL,
    reflection_notes TEXT,
    focus_score INT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. Session Logs (Real-time telemetry & AI coaching interventions)
CREATE TABLE IF NOT EXISTS session_logs (
    id SERIAL PRIMARY KEY,
    session_id INT REFERENCES sessions(id) ON DELETE CASCADE,
    log_type VARCHAR(50) NOT NULL,
    message TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. Templates Table (Pre-configured sprint strategies)
CREATE TABLE IF NOT EXISTS templates (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(150) NOT NULL,
    goal_description TEXT NOT NULL,
    duration_minutes INT NOT NULL,
    energy_level VARCHAR(50) NOT NULL,
    category VARCHAR(50) DEFAULT 'General',
    icon VARCHAR(50) DEFAULT 'Sparkles',
    ai_plan JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. Indexes for performance
CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_status ON sessions(status);
CREATE INDEX IF NOT EXISTS idx_sessions_created_at ON sessions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_session_logs_session_id ON session_logs(session_id);
CREATE INDEX IF NOT EXISTS idx_templates_user_id ON templates(user_id);

-- 7. Trigger for automatically updating updated_at timestamp on sessions
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS set_sessions_updated_at ON sessions;
CREATE TRIGGER set_sessions_updated_at
    BEFORE UPDATE ON sessions
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- 8. Seed Default User (id = 1)
INSERT INTO users (id, username, email)
VALUES (1, 'autopilot_pilot', 'pilot@sessionautopilot.ai')
ON CONFLICT (id) DO NOTHING;

-- Reset sequence to ensure future inserts don't collide
SELECT setval(pg_get_serial_sequence('users', 'id'), coalesce(max(id), 1)) FROM users;

-- 9. Seed Default Sprint Templates
INSERT INTO templates (user_id, title, goal_description, duration_minutes, energy_level, category, icon, ai_plan)
SELECT 
    1,
    'Deep Code Sprint',
    'Architect and implement clean modular backend API & unit tests',
    90,
    'High Focus',
    'Software Development',
    'Code2',
    '{
      "summary": "90-minute high-intensity engineering sprint with focused micro-tasks.",
      "recommendedBreakIntervals": 45,
      "tasks": [
        { "title": "System Architecture & Schema Design", "durationMinutes": 20, "objective": "Define DB models, endpoints, and validation contracts." },
        { "title": "Core Logic Implementation", "durationMinutes": 45, "objective": "Write business logic, error handlers, and edge cases." },
        { "title": "Testing & Code Polish", "durationMinutes": 25, "objective": "Run integration tests and format code for production." }
      ]
    }'::jsonb
WHERE NOT EXISTS (SELECT 1 FROM templates WHERE title = 'Deep Code Sprint');

INSERT INTO templates (user_id, title, goal_description, duration_minutes, energy_level, category, icon, ai_plan)
SELECT 
    1,
    'Academic Research Deep-Dive',
    'Review 3 research papers and draft literature synthesis summary',
    60,
    'Moderate',
    'Academic Study',
    'BookOpen',
    '{
      "summary": "60-minute structured academic analysis and synthesis session.",
      "recommendedBreakIntervals": 30,
      "tasks": [
        { "title": "Skim & Annotate Core Papers", "durationMinutes": 25, "objective": "Extract primary methodologies, results, and citations." },
        { "title": "Comparative Matrix Synthesis", "durationMinutes": 20, "objective": "Map key findings across the selected papers." },
        { "title": "Draft Summary Section", "durationMinutes": 15, "objective": "Write structured notes and key takeaways." }
      ]
    }'::jsonb
WHERE NOT EXISTS (SELECT 1 FROM templates WHERE title = 'Academic Research Deep-Dive');

INSERT INTO templates (user_id, title, goal_description, duration_minutes, energy_level, category, icon, ai_plan)
SELECT 
    1,
    'Content & Strategy Sprint',
    'Write engaging launch post and outline next week roadmap',
    45,
    'High Focus',
    'Strategic Planning',
    'Target',
    '{
      "summary": "45-minute focused writing and milestone roadmap planning session.",
      "recommendedBreakIntervals": 25,
      "tasks": [
        { "title": "Outline Core Value Propositions", "durationMinutes": 15, "objective": "Define top 3 benefits and audience hooks." },
        { "title": "Draft High-Impact Copy", "durationMinutes": 20, "objective": "Complete compelling body copy and calls to action." },
        { "title": "Review & Schedule Timeline", "durationMinutes": 10, "objective": "Set milestones and publishing checkpoints." }
      ]
    }'::jsonb
WHERE NOT EXISTS (SELECT 1 FROM templates WHERE title = 'Content & Strategy Sprint');

INSERT INTO templates (user_id, title, goal_description, duration_minutes, energy_level, category, icon, ai_plan)
SELECT 
    1,
    'Inbox Zero & Admin Blitz',
    'Clear backlog, process unread emails, and organize tasks',
    30,
    'Low Energy / Recovery',
    'Administrative Work',
    'CheckSquare',
    '{
      "summary": "30-minute low-friction rapid triage and admin clearing session.",
      "recommendedBreakIntervals": 30,
      "tasks": [
        { "title": "Urgent Email & Message Triage", "durationMinutes": 12, "objective": "Reply to high-priority items and archive." },
        { "title": "Calendar & Task Sync", "durationMinutes": 10, "objective": "Schedule upcoming commitments and deadlines." },
        { "title": "Workspace Clean Up", "durationMinutes": 8, "objective": "Organize desktop and close stale browser tabs." }
      ]
    }'::jsonb
WHERE NOT EXISTS (SELECT 1 FROM templates WHERE title = 'Inbox Zero & Admin Blitz');
