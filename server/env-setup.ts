// Environment variables setup for Vercel
// This ensures Supabase keys are loaded correctly

// Fallback URLs if not set in Vercel
const FALLBACK_SUPABASE_URL = 'https://hvzakrcovgfexqmrfinl.supabase.co';

// Environment setup
export const setupEnvironment = () => {
  // Ensure SUPABASE_URL is set
  if (!process.env.SUPABASE_URL) {
    process.env.SUPABASE_URL = FALLBACK_SUPABASE_URL;
    console.log('🔧 Using fallback SUPABASE_URL');
  }

  // Log environment status
  console.log('🔧 Environment Setup:');
  console.log(`- NODE_ENV: ${process.env.NODE_ENV}`);
  console.log(`- SUPABASE_URL: ${process.env.SUPABASE_URL}`);
  console.log(`- SUPABASE_ANON_KEY: ${process.env.SUPABASE_ANON_KEY ? 'Set ✓' : 'Missing ✗'}`);
  console.log(`- SUPABASE_SERVICE_ROLE_KEY: ${process.env.SUPABASE_SERVICE_ROLE_KEY ? 'Set ✓' : 'Missing ✗'}`);
  console.log(`- VITE_SUPABASE_URL: ${process.env.VITE_SUPABASE_URL ? 'Set ✓' : 'Missing ✗'}`);
  console.log(`- VITE_SUPABASE_ANON_KEY: ${process.env.VITE_SUPABASE_ANON_KEY ? 'Set ✓' : 'Missing ✗'}`);

  // Check required variables
  const requiredVars = ['SUPABASE_URL', 'SUPABASE_ANON_KEY', 'SUPABASE_SERVICE_ROLE_KEY'];
  const missing = requiredVars.filter(key => !process.env[key]);
  
  if (missing.length > 0) {
    console.error('❌ Missing required environment variables:', missing);
    console.error('🔧 Add these in Vercel Dashboard → Settings → Environment Variables');
    return false;
  }

  console.log('✅ All required environment variables are set');
  return true;
};