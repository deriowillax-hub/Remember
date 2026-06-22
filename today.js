/* ============================================================================
   REMEMBER — Today screen
   ============================================================================ */

const TodayScreen = {
  async render() {
    const app = document.getElementById("app");
    app.innerHTML = `<div class="flex items-center justify-center min-h-screen">${Loading()}</div>`;

    let followUpsToday, overdue, recent, closedToday, weekTotal, analytics;
    try {
      [followUpsToday, overdue, recent, closedToday, weekTotal, analytics] = await Promise.all([
        LeadsAPI.followUpsToday(),
        LeadsAPI.overdue(),
        LeadsAPI.recentlyAdded(4),
        SalesAPI.closedToday(),
        SalesAPI.weekTotal(),
        AnalyticsAPI.overview()
      ]);
    } catch (err) {
      console.error(err);
      app.innerHTML = ErrorState();
      return;
    }

    const dateStr = new Date().toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" });
    const name = window.AppState.session?.user?.user_metadata?.full_name?.split(" ")[0]
      || window.AppState.session?.user?.email?.split("@")[0]
      || "there";

    const message = buildMotivation(followUpsToday.length, overdue.length, closedToday.length);

    app.innerHTML = `
      <div class="min-h-screen flex flex-col relative pb-28">
        <header class="px-5 pt-8 pb-2 flex justify-between items-end">
          <div>
            <h1 class="font-headline-md font-bold text-3xl tracking-tight text-on-background">${dateStr}</h1>
            <p class="font-body-md text-sm text-on-surface-variant mt-1 font-medium">${message}</p>
          </div>
          <a href="#/settings" class="w-10 h-10 rounded-lg border border-primary bg-surface-container flex items-center justify-center shrink-0">
            <span class="font-headline-md font-bold text-lg text-primary">${UI.initials(name)[0] || "R"}</span>
          </a>
        </header>

        <section class="px-5 mt-6 grid grid-cols-2 gap-4">
          <div class="bg-surface-container border border-primary/30 rounded-lg p-4 flex flex-col">
            <span class="text-on-surface-variant text-xs uppercase tracking-wider font-medium mb-1">Win Rate</span>
            <span class="font-headline-md font-bold text-3xl text-primary">${analytics.conversionRate}%</span>
          </div>
          <div class="bg-surface-container border border-primary/30 rounded-lg p-4 flex flex-col">
            <span class="text-on-surface-variant text-xs uppercase tracking-wider font-medium mb-1">Sales This Week</span>
            <span class="font-headline-md font-bold text-3xl text-primary">${UI.fmtMoney(weekTotal)}</span>
          </div>
        </section>

        ${closedToday.length > 0 ? `
        <section class="px-5 mt-6">
          <div class="bg-won/10 border border-won/30 rounded-lg p-4 flex items-center gap-3">
            <span class="material-symbols-outlined text-won">celebration</span>
            <p class="text-sm text-on-background"><span class="font-bold text-won">${closedToday.length} sale${closedToday.length > 1 ? "s" : ""} closed today</span> — ${UI.fmtMoney(closedToday.reduce((s, c) => s + Number(c.amount), 0))} total</p>
          </div>
        </section>` : ""}

        <section class="mt-8">
          <h2 class="px-5 font-headline-md font-bold text-xl mb-4 flex items-center gap-2 text-on-background">
            Follow-ups Today
            ${followUpsToday.length > 0 ? `<span class="w-2 h-2 rounded-full bg-primary shadow-[0_0_8px_rgba(255,255,255,0.5)]"></span>` : ""}
          </h2>
          ${followUpsToday.length === 0
            ? `<div class="px-5">${UI.EmptyState({ iconName: "task_alt", title: "All clear for today", subtitle: "No follow-ups due. Great time to add a new lead or review thoughts." })}</div>`
            : `<div class="flex overflow-x-auto hide-scrollbar px-5 gap-4 snap-x snap-mandatory pb-2">
                ${followUpsToday.map(urgentCard).join("")}
              </div>`
          }
        </section>

        ${overdue.length > 0 ? `
        <section class="px-5 mt-8">
          <h2 class="font-headline-md font-bold text-xl mb-4 flex items-center gap-2 text-error">
            Overdue <span class="text-sm font-normal text-error/80">(${overdue.length})</span>
          </h2>
          <div class="flex flex-col gap-3">
            ${overdue.slice(0, 5).map(UI.LeadCard).join("")}
          </div>
        </section>` : ""}

        <section class="px-5 mt-8 mb-6">
          <h2 class="font-headline-md font-bold text-xl mb-4 text-on-surface-variant">Recently Added</h2>
          ${recent.length === 0
            ? `${UI.EmptyState({ iconName: "person_add", title: "No leads yet", subtitle: "Add your first lead to start building your pipeline.", actionLabel: "Add Lead", actionAttr: 'data-action="open-add-lead"' })}`
            : `<div class="flex flex-col gap-3">${recent.map(UI.LeadCard).join("")}</div>`
          }
        </section>

        ${UI.BottomNav("today")}
      </div>
    `;

    UI.initBottomNav();
    bindLeadCardClicks(app);

    app.querySelector('[data-action="open-add-lead"]')?.addEventListener("click", () => Modals.openAddLead());
  }
};

function urgentCard(lead) {
  return `
    <div class="min-w-[260px] bg-surface-container border border-primary/30 rounded-lg p-5 flex flex-col justify-between snap-center shrink-0 lead-card" data-lead-id="${lead.id}">
      <div class="flex justify-between items-start mb-6">
        <div class="min-w-0 pr-2">
          <h3 class="font-headline-md font-bold text-lg text-on-background truncate">${UI.escapeHtml(lead.name)}</h3>
          <p class="text-on-surface-variant text-sm mt-0.5 truncate">${UI.escapeHtml(lead.company_name || lead.phone)}</p>
        </div>
        ${lead.budget ? `<div class="bg-primary/10 text-primary px-3 py-1 rounded-full text-sm font-bold font-headline-md shrink-0">${UI.fmtMoney(lead.budget)}</div>` : ""}
      </div>
      <a href="tel:${lead.phone}" class="w-full bg-primary text-background font-headline-md font-bold py-3 rounded-full flex items-center justify-center gap-2 transition-transform active:scale-95" onclick="event.stopPropagation()">
        ${UI.icon("call", 'class="text-[20px]"')} Call Now
      </a>
    </div>`;
}

function buildMotivation(dueCount, overdueCount, closedCount) {
  if (closedCount > 0) return `${closedCount} sale${closedCount > 1 ? "s" : ""} closed today. Great momentum.`;
  if (overdueCount > 0) return `${overdueCount} overdue follow-up${overdueCount > 1 ? "s" : ""} need attention.`;
  if (dueCount > 0) return `You have ${dueCount} follow-up${dueCount > 1 ? "s" : ""} today. Time to follow up.`;
  return "No overdue follow-ups. Clean slate today.";
}

function bindLeadCardClicks(scope) {
  scope.querySelectorAll(".lead-card").forEach(card => {
    card.addEventListener("click", () => {
      window.location.hash = `#/leads/${card.dataset.leadId}`;
    });
  });
}

function Loading() {
  return `<div class="flex flex-col items-center gap-3">
    <div class="w-8 h-8 border-2 border-outline-variant border-t-primary rounded-full animate-spin"></div>
    <span class="text-sm text-on-surface-variant">Loading...</span>
  </div>`;
}

function ErrorState() {
  return `<div class="flex flex-col items-center justify-center min-h-screen px-8 text-center gap-3">
    <span class="material-symbols-outlined text-4xl text-error">error</span>
    <p class="text-on-surface-variant text-sm">Something went wrong loading your data.</p>
    <button onclick="window.location.reload()" class="px-5 py-2.5 rounded-full bg-primary text-on-primary font-display font-bold text-sm">Retry</button>
  </div>`;
}

window.TodayScreen = TodayScreen;
window.Loading = Loading;
window.ErrorState = ErrorState;
window.bindLeadCardClicks = bindLeadCardClicks;
