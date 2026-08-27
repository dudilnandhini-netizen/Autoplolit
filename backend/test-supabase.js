import pg from 'pg';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { createClient } from '@supabase/supabase-js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from backend folder or root folder
dotenv.config({ path: path.join(__dirname, '.env') });
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const { Pool } = pg;

console.log('\n======================================================');
console.log('⚡ Session Autopilot - Supabase Connection Diagnostic');
console.log('======================================================\n');

async function testPostgresConnection() {
  let dbUrl = process.env.DATABASE_URL;

  console.log('🔍 Step 1: Testing PostgreSQL / Supabase Database Connection (DATABASE_URL)...');

  if (!dbUrl || dbUrl.trim() === '') {
    console.log('⚠️  DATABASE_URL is not set in .env.');
    console.log('💡 Tip: Get your connection string from: Supabase Dashboard -> Project Settings -> Database -> Connection string (URI)\n');
    return false;
  }

  // Strip brackets if any exist from template placeholders like [password]
  if (dbUrl.includes(':[') && dbUrl.includes(']@')) {
    dbUrl = dbUrl.replace(/:\[([^\]]+)\]@/, ':$1@');
  }

  const isSupabase = dbUrl.includes('supabase') || dbUrl.includes('pooler');
  console.log(`📡 Connecting to: ${isSupabase ? 'Supabase Cloud Host' : 'Database Host'}...`);

  const pool = new Pool({
    connectionString: dbUrl,
    ssl: isSupabase || process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
    connectionTimeoutMillis: 10000
  });

  try {
    const start = Date.now();
    const res = await pool.query('SELECT current_database(), current_user, version()');
    const elapsed = Date.now() - start;

    console.log(`✅ PostgreSQL Connected successfully in ${elapsed}ms!`);
    console.log(`   • Database: ${res.rows[0].current_database}`);
    console.log(`   • User: ${res.rows[0].current_user}`);
    console.log(`   • Version: ${res.rows[0].version.split(',')[0]}`);

    // Check existing tables
    const tableRes = await pool.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
    `);
    const tables = tableRes.rows.map(r => r.table_name);
    console.log(`   • Tables in public schema: ${tables.length > 0 ? tables.join(', ') : 'None yet (will be auto-created on server start)'}\n`);

    await pool.end();
    return true;
  } catch (err) {
    console.error('❌ PostgreSQL Connection Failed:');
    console.error(`   Error message: ${err.message}`);
    if (err.message.includes('password authentication failed')) {
      console.log('💡 Tip: Check your database password in Supabase Dashboard -> Project Settings -> Database.');
    } else if (err.message.includes('ENOTFOUND') || err.message.includes('getaddrinfo')) {
      console.log('💡 Tip: If using direct connection, try the Supabase Connection Pooler string (port 6543) instead of port 5432.');
    }
    console.log('');
    await pool.end();
    return false;
  }
}

async function testSupabaseSdkConnection() {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

  console.log('🔍 Step 2: Testing Supabase JS SDK Connection (SUPABASE_URL & SUPABASE_ANON_KEY)...');

  if (!supabaseUrl || !supabaseKey) {
    console.log('⚠️  SUPABASE_URL or SUPABASE_ANON_KEY is not set in .env.');
    console.log('💡 Tip: Find your Project URL and Anon key in Supabase Dashboard -> Project Settings -> API.\n');
    return false;
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseKey);
    const { data, error } = await supabase.from('templates').select('count', { count: 'exact', head: true });

    if (error) {
      if (error.code === 'PGRST116' || error.message.includes('relation "public.templates" does not exist') || error.code === '42P01') {
        console.log('✅ Supabase REST API connected and authenticated successfully!\n');
        return true;
      } else {
        console.log(`⚠️ Supabase API responded with: ${error.message} (Code: ${error.code})\n`);
        return false;
      }
    }

    console.log('✅ Supabase REST API connected and authenticated successfully!\n');
    return true;
  } catch (err) {
    console.error('❌ Supabase SDK Request Failed:', err.message, '\n');
    return false;
  }
}

async function run() {
  const pgOk = await testPostgresConnection();
  const sdkOk = await testSupabaseSdkConnection();

  console.log('======================================================');
  if (pgOk && sdkOk) {
    console.log('🎉 Supabase is fully connected & ready for Session Autopilot!');
  } else if (pgOk || sdkOk) {
    console.log('⚡ Supabase connection active!');
  } else {
    console.log('ℹ️  Currently using local embedded database mode.');
  }
  console.log('======================================================\n');
}

run();
