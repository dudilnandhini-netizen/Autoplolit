import pg from 'pg';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '.env') });
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const { Pool } = pg;

const dataDir = path.join(__dirname, '..', 'data');
const fallbackDbPath = path.join(dataDir, 'session_autopilot_db.json');

// Ensure data directory exists
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

let dbMode = 'postgres';
let pool = null;

// Embedded file-backed DB engine for seamless fallback
class LocalEmbeddedDatabase {
  constructor(filePath) {
    this.filePath = filePath;
    this.data = {
      users: [
        {
          id: 1,
          username: 'autopilot_pilot',
          email: 'pilot@sessionautopilot.ai',
          created_at: new Date().toISOString()
        }
      ],
      sessions: [],
      session_logs: [],
      templates: [
        {
          id: 1,
          user_id: 1,
          title: 'Deep Code Sprint',
          goal_description: 'Architect and implement clean modular backend API & unit tests',
          duration_minutes: 90,
          energy_level: 'High Focus',
          category: 'Software Development',
          icon: 'Code2',
          ai_plan: {
            summary: '90-minute high-intensity engineering sprint with focused micro-tasks.',
            recommendedBreakIntervals: 45,
            tasks: [
              { title: 'System Architecture & Schema Design', durationMinutes: 20, objective: 'Define DB models, endpoints, and validation contracts.' },
              { title: 'Core Logic Implementation', durationMinutes: 45, objective: 'Write business logic, error handlers, and edge cases.' },
              { title: 'Testing & Code Polish', durationMinutes: 25, objective: 'Run integration tests and format code for production.' }
            ]
          },
          created_at: new Date().toISOString()
        },
        {
          id: 2,
          user_id: 1,
          title: 'Academic Research Deep-Dive',
          goal_description: 'Review 3 research papers and draft literature synthesis summary',
          duration_minutes: 60,
          energy_level: 'Moderate',
          category: 'Academic Study',
          icon: 'BookOpen',
          ai_plan: {
            summary: '60-minute structured academic analysis and synthesis session.',
            recommendedBreakIntervals: 30,
            tasks: [
              { title: 'Skim & Annotate Core Papers', durationMinutes: 25, objective: 'Extract primary methodologies, results, and citations.' },
              { title: 'Comparative Matrix Synthesis', durationMinutes: 20, objective: 'Map key findings across the selected papers.' },
              { title: 'Draft Summary Section', durationMinutes: 15, objective: 'Write structured notes and key takeaways.' }
            ]
          },
          created_at: new Date().toISOString()
        },
        {
          id: 3,
          user_id: 1,
          title: 'Content & Strategy Sprint',
          goal_description: 'Write engaging launch post and outline next week roadmap',
          duration_minutes: 45,
          energy_level: 'High Focus',
          category: 'Strategic Planning',
          icon: 'Target',
          ai_plan: {
            summary: '45-minute focused writing and milestone roadmap planning session.',
            recommendedBreakIntervals: 25,
            tasks: [
              { title: 'Outline Core Value Propositions', durationMinutes: 15, objective: 'Define top 3 benefits and audience hooks.' },
              { title: 'Draft High-Impact Copy', durationMinutes: 20, objective: 'Complete compelling body copy and calls to action.' },
              { title: 'Review & Schedule Timeline', durationMinutes: 10, objective: 'Set milestones and publishing checkpoints.' }
            ]
          },
          created_at: new Date().toISOString()
        },
        {
          id: 4,
          user_id: 1,
          title: 'Inbox Zero & Admin Blitz',
          goal_description: 'Clear backlog, process unread emails, and organize tasks',
          duration_minutes: 30,
          energy_level: 'Low Energy / Recovery',
          category: 'Administrative Work',
          icon: 'CheckSquare',
          ai_plan: {
            summary: '30-minute low-friction rapid triage and admin clearing session.',
            recommendedBreakIntervals: 30,
            tasks: [
              { title: 'Urgent Email & Message Triage', durationMinutes: 12, objective: 'Reply to high-priority items and archive.' },
              { title: 'Calendar & Task Sync', durationMinutes: 10, objective: 'Schedule upcoming commitments and deadlines.' },
              { title: 'Workspace Clean Up', durationMinutes: 8, objective: 'Organize desktop and close stale browser tabs.' }
            ]
          },
          created_at: new Date().toISOString()
        }
      ]
    };
    this.load();
  }

  load() {
    try {
      if (fs.existsSync(this.filePath)) {
        const raw = fs.readFileSync(this.filePath, 'utf8');
        const parsed = JSON.parse(raw);
        this.data = { ...this.data, ...parsed };
      } else {
        this.save();
      }
    } catch (e) {
      console.warn('⚠️ Could not load local DB file, using in-memory state:', e.message);
    }
  }

  save() {
    try {
      fs.writeFileSync(this.filePath, JSON.stringify(this.data, null, 2), 'utf8');
    } catch (e) {
      console.error('❌ Failed to save local DB:', e.message);
    }
  }

  async query(text, params = []) {
    this.load();
    const cleanSql = text.trim();

    // SELECT user by id or default
    if (/SELECT \* FROM users/i.test(cleanSql)) {
      return { rows: this.data.users, rowCount: this.data.users.length };
    }

    // INSERT INTO users
    if (/INSERT INTO users/i.test(cleanSql)) {
      const newUser = {
        id: this.data.users.length + 1,
        username: params[0] || 'pilot',
        email: params[1] || 'pilot@sessionautopilot.ai',
        created_at: new Date().toISOString()
      };
      this.data.users.push(newUser);
      this.save();
      return { rows: [newUser], rowCount: 1 };
    }

    // SELECT SESSIONS
    if (/SELECT \* FROM sessions WHERE id =/i.test(cleanSql)) {
      const id = parseInt(params[0], 10);
      const session = this.data.sessions.find(s => s.id === id);
      return { rows: session ? [session] : [], rowCount: session ? 1 : 0 };
    }

    if (/SELECT \* FROM sessions WHERE user_id =/i.test(cleanSql) && /ORDER BY/i.test(cleanSql)) {
      const userId = parseInt(params[0], 10);
      let results = this.data.sessions.filter(s => s.user_id === userId);
      results = results.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      return { rows: results, rowCount: results.length };
    }

    if (/SELECT \* FROM sessions/i.test(cleanSql)) {
      let results = [...this.data.sessions].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      return { rows: results, rowCount: results.length };
    }

    // INSERT INTO sessions
    if (/INSERT INTO sessions/i.test(cleanSql)) {
      const newSession = {
        id: this.data.sessions.length > 0 ? Math.max(...this.data.sessions.map(s => s.id)) + 1 : 1,
        user_id: parseInt(params[0], 10) || 1,
        goal_description: params[1],
        duration_minutes: parseInt(params[2], 10),
        energy_level: params[3],
        category: params[4] || 'General',
        status: params[5] || 'planned',
        ai_plan: typeof params[6] === 'string' ? JSON.parse(params[6]) : params[6],
        reflection_notes: params[7] || null,
        focus_score: params[8] ? parseInt(params[8], 10) : null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      this.data.sessions.unshift(newSession);
      this.save();
      return { rows: [newSession], rowCount: 1 };
    }

    // UPDATE sessions
    if (/^UPDATE sessions/i.test(cleanSql.replace(/\s+/g, ' '))) {
      const idMatch = cleanSql.match(/WHERE\s+id\s*=\s*\$(\d+)/i);
      const targetId = idMatch ? parseInt(params[parseInt(idMatch[1], 10) - 1], 10) : parseInt(params[params.length - 1], 10);
      const sessionIndex = this.data.sessions.findIndex(s => s.id === targetId);

      if (sessionIndex !== -1) {
        const session = this.data.sessions[sessionIndex];

        const statusMatch = cleanSql.match(/status\s*=\s*\$(\d+)/i);
        if (statusMatch) {
          session.status = params[parseInt(statusMatch[1], 10) - 1];
        }

        const scoreMatch = cleanSql.match(/focus_score\s*=\s*\$(\d+)/i);
        if (scoreMatch) {
          const val = params[parseInt(scoreMatch[1], 10) - 1];
          session.focus_score = val !== null && val !== undefined ? parseInt(val, 10) : null;
        }

        const notesMatch = cleanSql.match(/reflection_notes\s*=\s*\$(\d+)/i);
        if (notesMatch) {
          session.reflection_notes = params[parseInt(notesMatch[1], 10) - 1];
        }

        const planMatch = cleanSql.match(/ai_plan\s*=\s*\$(\d+)/i);
        if (planMatch) {
          const rawPlan = params[parseInt(planMatch[1], 10) - 1];
          session.ai_plan = typeof rawPlan === 'string' ? JSON.parse(rawPlan) : rawPlan;
        }

        session.updated_at = new Date().toISOString();
        this.data.sessions[sessionIndex] = session;
        this.save();
        return { rows: [session], rowCount: 1 };
      }
      return { rows: [], rowCount: 0 };
    }

    // DELETE session
    if (/DELETE FROM sessions WHERE id =/i.test(cleanSql)) {
      const id = parseInt(params[0], 10);
      this.data.sessions = this.data.sessions.filter(s => s.id !== id);
      this.data.session_logs = this.data.session_logs.filter(l => l.session_id !== id);
      this.save();
      return { rows: [], rowCount: 1 };
    }

    // SESSION LOGS
    if (/SELECT \* FROM session_logs WHERE session_id =/i.test(cleanSql)) {
      const sessionId = parseInt(params[0], 10);
      const logs = this.data.session_logs.filter(l => l.session_id === sessionId);
      logs.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
      return { rows: logs, rowCount: logs.length };
    }

    if (/INSERT INTO session_logs/i.test(cleanSql)) {
      const newLog = {
        id: this.data.session_logs.length > 0 ? Math.max(...this.data.session_logs.map(l => l.id)) + 1 : 1,
        session_id: parseInt(params[0], 10),
        log_type: params[1],
        message: params[2],
        created_at: new Date().toISOString()
      };
      this.data.session_logs.push(newLog);
      this.save();
      return { rows: [newLog], rowCount: 1 };
    }

    // TEMPLATES
    if (/SELECT \* FROM templates/i.test(cleanSql)) {
      return { rows: this.data.templates, rowCount: this.data.templates.length };
    }

    if (/INSERT INTO templates/i.test(cleanSql)) {
      const newTemplate = {
        id: this.data.templates.length > 0 ? Math.max(...this.data.templates.map(t => t.id)) + 1 : 1,
        user_id: parseInt(params[0], 10) || 1,
        title: params[1],
        goal_description: params[2],
        duration_minutes: parseInt(params[3], 10),
        energy_level: params[4],
        category: params[5] || 'General',
        icon: params[6] || 'Sparkles',
        ai_plan: typeof params[7] === 'string' ? JSON.parse(params[7]) : params[7],
        created_at: new Date().toISOString()
      };
      this.data.templates.push(newTemplate);
      this.save();
      return { rows: [newTemplate], rowCount: 1 };
    }

    return { rows: [], rowCount: 0 };
  }
}

const localDb = new LocalEmbeddedDatabase(fallbackDbPath);

// Initialize DB schema & connections
export async function initDatabase() {
  let dbUrl = process.env.DATABASE_URL;

  if (dbUrl && dbUrl.trim() !== '') {
    try {
      if (dbUrl.includes(':[') && dbUrl.includes(']@')) {
        dbUrl = dbUrl.replace(/:\[([^\]]+)\]@/, ':$1@');
      }
      const isSupabase = dbUrl.includes('supabase') || dbUrl.includes('pooler');
      const isCloudDb = isSupabase || (!dbUrl.includes('localhost') && !dbUrl.includes('127.0.0.1'));

      console.log(`🔌 Connecting to ${isSupabase ? 'Supabase PostgreSQL' : 'PostgreSQL Database'}...`);

      // Supabase & cloud PostgreSQL require SSL
      const sslConfig = isCloudDb || process.env.NODE_ENV === 'production'
        ? { rejectUnauthorized: false }
        : false;

      pool = new Pool({
        connectionString: dbUrl,
        ssl: sslConfig,
        max: 10,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 10000
      });

      // Test connection
      const testRes = await pool.query('SELECT current_database(), version()');
      const dbName = testRes.rows[0]?.current_database || 'postgres';
      console.log(`✅ Connected to ${isSupabase ? '⚡ Supabase PostgreSQL' : 'PostgreSQL'} [DB: ${dbName}] successfully.`);
      dbMode = 'postgres';

      // Run schema migrations automatically
      await pool.query(`
        CREATE TABLE IF NOT EXISTS users (
            id SERIAL PRIMARY KEY,
            username VARCHAR(100) UNIQUE NOT NULL,
            email VARCHAR(255) UNIQUE NOT NULL,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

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

        CREATE TABLE IF NOT EXISTS session_logs (
            id SERIAL PRIMARY KEY,
            session_id INT REFERENCES sessions(id) ON DELETE CASCADE,
            log_type VARCHAR(50) NOT NULL,
            message TEXT NOT NULL,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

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

        CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);
        CREATE INDEX IF NOT EXISTS idx_sessions_status ON sessions(status);
        CREATE INDEX IF NOT EXISTS idx_sessions_created_at ON sessions(created_at DESC);
        CREATE INDEX IF NOT EXISTS idx_session_logs_session_id ON session_logs(session_id);
        CREATE INDEX IF NOT EXISTS idx_templates_user_id ON templates(user_id);
      `);

      // Ensure default user exists
      const userRes = await pool.query('SELECT * FROM users WHERE id = 1');
      if (userRes.rows.length === 0) {
        await pool.query(`
          INSERT INTO users (id, username, email) 
          VALUES (1, 'autopilot_pilot', 'pilot@sessionautopilot.ai')
          ON CONFLICT (id) DO NOTHING;
        `);
      }

      // Seed initial templates if empty
      const tempRes = await pool.query('SELECT * FROM templates');
      if (tempRes.rows.length === 0) {
        for (const t of localDb.data.templates) {
          await pool.query(`
            INSERT INTO templates (user_id, title, goal_description, duration_minutes, energy_level, category, icon, ai_plan)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
          `, [1, t.title, t.goal_description, t.duration_minutes, t.energy_level, t.category, t.icon, JSON.stringify(t.ai_plan)]);
        }
      }

      console.log('✅ Supabase / PostgreSQL Schema & Seed data verified.');
      return;
    } catch (err) {
      console.warn('⚠️ PostgreSQL / Supabase connection failed (' + err.message + '). Switching seamlessly to high-speed local embedded database.');
      dbMode = 'local';
    }
  } else {
    console.log('ℹ️ No DATABASE_URL supplied in .env. Using high-performance local embedded database engine.');
    dbMode = 'local';
  }
}

// Unified query function
export async function query(text, params = []) {
  if (dbMode === 'postgres' && pool) {
    try {
      return await pool.query(text, params);
    } catch (err) {
      console.error('PostgreSQL query error, falling back to local store:', err.message);
      return await localDb.query(text, params);
    }
  }
  return await localDb.query(text, params);
}

export function getDbMode() {
  return dbMode;
}

export default {
  query,
  initDatabase,
  getDbMode
};
