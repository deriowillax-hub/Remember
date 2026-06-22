/* ============================================================================
   REMEMBER — Settings screen
   ============================================================================ */

const SettingsScreen = {
  async render() {
    const app = document.getElementById("app");
    app.innerHTML = `<div class="flex items-center justify-center min-h-screen">${window.Loading()}</div>`;

    let settings;
    try {
      settings = await SettingsAPI.get();
    } catch (err) {
      console.error(err);
      app.innerHTML = window.ErrorState();
      return;
    }

    const user = window.AppState.session?.user;
    const name = user?.user_metadata?.full_name || user?.email?.split("@")[0] || "User";
    const email = user?.email || "";
    const avatar = user?.user_metadata?.avatar_url;

    app.innerHTML = `
      <div class="bg-background text-on-surface flex flex-col min-h-screen pb-28">
        <header class="sticky top-0 z-10 bg-background/95 backdrop-blur-sm border-b border-outline-variant px-6 py-5 flex items-center justify-between">
          <h1 class="text-2xl font-bold font-display tracking-tight">Settings</h1>
        </header>

        <main class="flex-1 px-4 py-6 space-y-8 max-w-md mx-auto w-full">
          <section class="flex items-center gap-4 bg-surface-container p-4 rounded-lg border border-outline-variant">
            ${avatar
              ? `<img src="${avatar}" class="w-16 h-16 rounded-full flex-shrink-0 object-cover" />`
              : `<div class="w-16 h-16 rounded-full bg-surface-container-high flex-shrink-0 flex items-center justify-center font-display font-bold text-xl text-on-surface">${UI.initials(name)}</div>`
            }
            <div class="flex-1 min-w-0">
              <h2 class="text-lg font-bold font-display truncate">${UI.escapeHtml(name)}</h2>
              <p class="text-sm text-on-surface-variant truncate">${UI.escapeHtml(email)}</p>
            </div>
          </section>

          <section class="space-y-3">
            <h3 class="text-xs font-bold uppercase tracking-wider text-on-surface-variant px-2 font-label-sm">Notifications</h3>
            <div class="bg-surface-container border border-outline-variant rounded-lg overflow-hidden">
              ${toggleRow("notification_enabled", "notifications", "All Notifications", settings.notification_enabled)}
              ${toggleRow("daily_digest_enabled", "summarize", "Daily Pipeline Summary", settings.daily_digest_enabled)}
              ${toggleRow("deal_celebrations_enabled", "celebration", "Deal Closed Celebrations", settings.deal_celebrations_enabled)}
              ${toggleRow("unattended_alerts_enabled", "warning", "Unattended Leads Alerts", settings.unattended_alerts_enabled, true)}
            </div>
          </section>

          <section class="space-y-3">
            <h3 class="text-xs font-bold uppercase tracking-wider text-on-surface-variant px-2 font-label-sm">Reminder Time</h3>
            <div class="bg-surface-container border border-outline-variant rounded-lg p-4 flex items-center justify-between">
              <span class="text-sm font-medium">Daily digest time</span>
              <input type="time" id="reminder-time" value="${settings.reminder_time?.slice(0,5) || "08:00"}" class="bg-surface-container-high border border-outline-variant rounded-md px-3 py-1.5 text-sm text-on-surface"/>
            </div>
          </section>

          <section class="space-y-3">
            <h3 class="text-xs font-bold uppercase tracking-wider text-on-surface-variant px-2 font-label-sm">Account</h3>
            <div class="bg-surface-container border border-outline-variant rounded-lg overflow-hidden flex flex-col">
              <button id="export-btn" class="flex items-center gap-3 w-full p-4 border-b border-outline-variant text-left hover:bg-white/5 transition-colors">
                ${UI.icon("export", 'class="text-on-surface-variant"')}
                <span class="font-medium text-sm font-display">Export Data</span>
              </button>
              <button id="signout-btn" class="flex items-center gap-3 w-full p-4 text-left hover:bg-white/5 transition-colors">
                ${UI.icon("logout", 'class="text-error"')}
                <span class="font-medium text-sm font-display text-error">Sign Out</span>
              </button>
            </div>
          </section>

          <div class="text-center pb-8 pt-4">
            <p class="text-xs text-on-surface-variant font-label-sm tracking-widest">REMEMBER V1.0.0</p>
          </div>
        </main>

        ${UI.BottomNav("settings")}
      </div>
    `;

    UI.initBottomNav();

    app.querySelectorAll(".toggle-input").forEach(input => {
      input.addEventListener("change", async (e) => {
        try {
          await SettingsAPI.update({ [e.target.dataset.field]: e.target.checked });
          UI.toast("Saved", "success");
        } catch (err) {
          console.error(err);
          UI.toast("Couldn't save setting", "error");
          e.target.checked = !e.target.checked;
        }
      });
    });

    app.querySelector("#reminder-time").addEventListener("change", async (e) => {
      try {
        await SettingsAPI.update({ reminder_time: e.target.value });
        UI.toast("Reminder time updated", "success");
      } catch (err) {
        console.error(err);
        UI.toast("Couldn't save", "error");
      }
    });

    app.querySelector("#export-btn").addEventListener("click", () => this.exportData());
    app.querySelector("#signout-btn").addEventListener("click", () => this.confirmSignOut());
  },

  async exportData() {
    UI.toast("Preparing export...");
    try {
      const [leads, sales, thoughts] = await Promise.all([
        LeadsAPI.list({ archived: false }),
        SalesAPI.list(),
        ThoughtsAPI.list({ archived: false })
      ]);
      const payload = { exported_at: new Date().toISOString(), leads, sales, thoughts };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `remember-export-${UI.todayISO()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      UI.toast("Export downloaded", "success");
    } catch (err) {
      console.error(err);
      UI.toast("Export failed", "error");
    }
  },

  confirmSignOut() {
    const root = document.getElementById("modal-root");
    root.innerHTML = `
      <div class="fixed inset-0 z-[60] flex items-center justify-center px-6">
        <div class="fixed inset-0 bg-black/60" data-close-so="1"></div>
        <div class="bg-surface-container border border-outline-variant rounded-xl p-6 max-w-sm w-full relative animate-fade-in">
          <h3 class="font-display font-bold text-lg mb-2">Sign out?</h3>
          <p class="text-sm text-on-surface-variant mb-5">You'll need to sign in with Google again to access your leads.</p>
          <div class="flex gap-3">
            <button data-close-so="1" class="flex-1 h-12 border border-outline-variant rounded-lg font-display font-medium">Cancel</button>
            <button id="confirm-signout" class="flex-1 h-12 bg-error text-on-error rounded-lg font-display font-bold">Sign Out</button>
          </div>
        </div>
      </div>`;
    root.querySelectorAll("[data-close-so]").forEach(el => el.addEventListener("click", () => { root.innerHTML = ""; }));
    root.querySelector("#confirm-signout").addEventListener("click", () => Auth.signOut());
  }
};

function toggleRow(field, iconName, label, checked, isLast = false) {
  return `
    <div class="flex items-center justify-between p-4 ${isLast ? "" : "border-b border-outline-variant"}">
      <div class="flex items-center gap-3">
        <span class="material-symbols-outlined text-on-surface-variant">${iconName}</span>
        <p class="font-medium text-sm">${label}</p>
      </div>
      <label class="relative inline-flex items-center cursor-pointer">
        <input type="checkbox" class="toggle-input sr-only" data-field="${field}" ${checked ? "checked" : ""}/>
        <span class="w-12 h-6 rounded-full transition-colors ${checked ? "bg-primary" : "bg-surface-variant"} relative">
          <span class="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-on-primary transition-transform ${checked ? "translate-x-6" : ""}"></span>
        </span>
      </label>
    </div>`;
}

window.SettingsScreen = SettingsScreen;
