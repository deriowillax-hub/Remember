/* ============================================================================
   REMEMBER — Supabase client
   ============================================================================ */

const SUPABASE_URL = "https://uhewxlxitlzrufxzhvpg.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVoZXd4bHhpdGx6cnVmeHpodnBnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODE3MTE0NjcsImV4cCI6MjA5NzI4NzQ2N30.pbCgCKRvbrBkWZq2giWzlR5CeH1SMMXeNcYQ8Xxv_AQ";

window.supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true
  }
});

/* ----------------------------------------------------------------------------
   Auth helpers
   ---------------------------------------------------------------------------- */
const Auth = {
  async getSession() {
    const { data, error } = await window.supabaseClient.auth.getSession();
    if (error) {
      console.error("getSession error", error);
      return null;
    }
    return data.session;
  },

  async signInWithGoogle() {
    const redirectTo = window.location.origin + window.location.pathname;
    const { error } = await window.supabaseClient.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo }
    });
    if (error) {
      console.error("Google sign-in error", error);
      throw error;
    }
  },

  async signOut() {
    await window.supabaseClient.auth.signOut();
    window.location.hash = "#/login";
    window.location.reload();
  },

  onAuthStateChange(callback) {
    window.supabaseClient.auth.onAuthStateChange((_event, session) => {
      callback(session);
    });
  }
};

window.Auth = Auth;
