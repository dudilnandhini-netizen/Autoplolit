import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

let supabase = null;

if (supabaseUrl && supabaseKey) {
  try {
    supabase = createClient(supabaseUrl, supabaseKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false
      }
    });
    console.log('⚡ Supabase JavaScript client initialized.');
  } catch (err) {
    console.warn('⚠️ Could not initialize Supabase JS client:', err.message);
  }
} else {
  console.log('ℹ️ SUPABASE_URL or SUPABASE_ANON_KEY not set. Backend will use PostgreSQL connection pool / local fallback.');
}

export { supabase };
export default supabase;
