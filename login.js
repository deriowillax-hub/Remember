/* ============================================================================
   REMEMBER — Login screen
   ============================================================================ */

const LoginScreen = {
  render() {
    const app = document.getElementById("app");
    app.innerHTML = `
      <div class="min-h-screen flex flex-col items-center justify-center px-8 bg-background text-on-background relative overflow-hidden">
        <div class="absolute inset-0 opacity-[0.04] pointer-events-none" style="background-image: radial-gradient(circle at 50% 0%, white, transparent 60%);"></div>

        <div class="w-20 h-20 rounded-2xl border border-primary bg-surface-container flex items-center justify-center mb-8 shadow-[0_0_40px_rgba(255,255,255,0.08)]">
          <svg width="36" height="36" viewBox="0 0 256 256" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M58 30 L150 30 C180 30 205 50 205 85 C205 112 188 130 165 138 L210 195 L165 195 L125 145 L100 145 L100 195 L58 195 Z M100 65 L100 110 L145 110 C160 110 168 100 168 87.5 C168 75 160 65 145 65 Z" fill="white"/>
          </svg>
        </div>

        <h1 class="font-headline-md font-bold text-3xl text-on-background mb-2">Remember</h1>
        <p class="text-on-surface-variant text-sm text-center mb-12 max-w-xs">Your sales memory. Leads, follow-ups, and ideas — all in one fast place.</p>

        <button id="google-signin-btn" class="w-full max-w-xs h-14 bg-primary text-on-primary font-display font-bold rounded-lg flex items-center justify-center gap-3 active:scale-[0.98] transition-transform">
          <svg width="20" height="20" viewBox="0 0 48 48">
            <path fill="#273237" d="M44.5 20H24v8.5h11.8C34.7 33.9 30.1 37 24 37c-7.2 0-13-5.8-13-13s5.8-13 13-13c3.1 0 5.9 1.1 8.1 2.9l6.4-6.4C34.6 4.1 29.6 2 24 2 11.8 2 2 11.8 2 24s9.8 22 22 22c11 0 21-8 21-22 0-1.3-.1-2.7-.5-4z"/>
          </svg>
          Sign in with Google
        </button>

        <p class="text-on-surface-variant text-xs text-center mt-8 max-w-xs">By continuing, your data is stored securely and only ever visible to you.</p>
      </div>
    `;

    app.querySelector("#google-signin-btn").addEventListener("click", async (e) => {
      const btn = e.currentTarget;
      btn.disabled = true;
      btn.innerHTML = `<div class="w-5 h-5 border-2 border-on-primary/40 border-t-on-primary rounded-full animate-spin"></div>`;
      try {
        await Auth.signInWithGoogle();
      } catch (err) {
        UI.toast("Sign-in failed. Try again.", "error");
        btn.disabled = false;
        this.render();
      }
    });
  }
};

window.LoginScreen = LoginScreen;
