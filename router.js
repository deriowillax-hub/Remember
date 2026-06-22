/* ============================================================================
   REMEMBER — Router & App bootstrap
   ============================================================================ */

window.AppState = { session: null, ready: false };

const Router = {
  currentRoute: null,

  async start() {
    Auth.onAuthStateChange((session) => {
      const wasLoggedIn = !!window.AppState.session;
      window.AppState.session = session;
      if (!wasLoggedIn && session) {
        window.location.hash = "#/today";
      }
      if (wasLoggedIn && !session) {
        this.handleRoute();
      }
    });

    window.AppState.session = await Auth.getSession();
    window.AppState.ready = true;

    window.addEventListener("hashchange", () => this.handleRoute());
    this.handleRoute();
  },

  async handleRoute() {
    const hash = window.location.hash || "#/today";
    document.getElementById("modal-root").innerHTML = "";

    if (!window.AppState.session) {
      this.currentRoute = "login";
      window.LoginScreen.render();
      return;
    }

    const leadMatch = hash.match(/^#\/leads\/([a-f0-9-]+)$/i);

    if (hash === "#/login") {
      this.currentRoute = "login";
      window.LoginScreen.render();
    } else if (hash === "#/leads") {
      this.currentRoute = "leads";
      window.LeadsScreen.render();
    } else if (leadMatch) {
      this.currentRoute = "lead_detail:" + leadMatch[1];
      window.LeadDetailScreen.render(leadMatch[1]);
    } else if (hash === "#/thoughts") {
      this.currentRoute = "thoughts";
      window.ThoughtsScreen.render();
    } else if (hash === "#/sales") {
      this.currentRoute = "sales";
      window.SalesScreen.render();
    } else if (hash === "#/analytics") {
      this.currentRoute = "analytics";
      window.AnalyticsScreen.render();
    } else if (hash === "#/settings") {
      this.currentRoute = "settings";
      window.SettingsScreen.render();
    } else {
      this.currentRoute = "today";
      window.TodayScreen.render();
    }
  },

  refreshCurrentScreen() {
    this.handleRoute();
  }
};

window.Router = Router;

document.addEventListener("DOMContentLoaded", () => {
  Router.start();
});
