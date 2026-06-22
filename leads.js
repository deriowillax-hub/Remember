/* ============================================================================
   REMEMBER — Leads list screen
   ============================================================================ */

const LeadsScreen = {
  state: { filter: "all", sort: "follow_up_soonest", search: "", showArchived: false },

  async render() {
    const app = document.getElementById("app");
    app.innerHTML = `<div class="flex items-center justify-center min-h-screen">${window.Loading()}</div>`;

    let leads;
    try {
      const temp = ["hot", "warm", "cold"].includes(this.state.filter) ? this.state.filter : undefined;
      const status = ["won", "lost"].includes(this.state.filter) ? this.state.filter : undefined;
      leads = await LeadsAPI.list({
        temperature: temp,
        status,
        archived: this.state.showArchived,
        sort: this.state.sort,
        search: this.state.search || undefined
      });
    } catch (err) {
      console.error(err);
      app.innerHTML = window.ErrorState();
      return;
    }

    const pills = [
      { key: "all", label: "All" },
      { key: "hot", label: "Hot" },
      { key: "warm", label: "Warm" },
      { key: "cold", label: "Cold" },
      { key: "won", label: "Won" },
      { key: "lost", label: "Lost" }
    ];

    app.innerHTML = `
      <div class="min-h-screen pb-28">
        <header class="sticky top-0 z-10 px-margin-mobile pt-6 pb-2 bg-background">
          <div class="relative mb-stack-sm">
            <span class="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-outline">search</span>
            <input id="leads-search" class="w-full bg-surface-container border border-outline-variant rounded-xl h-12 pl-12 pr-4 text-on-surface placeholder-outline focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors" placeholder="Search leads..." type="text" value="${UI.escapeHtml(this.state.search)}"/>
          </div>
          <div class="flex items-center justify-between gap-2">
            <div class="flex gap-stack-sm overflow-x-auto no-scrollbar pb-2 flex-1">
              ${pills.map(p => `
                <button data-pill="${p.key}" class="px-5 py-2 rounded-full border ${this.state.filter === p.key ? "border-primary text-primary bg-surface-container" : "border-outline-variant text-on-surface-variant"} font-medium text-label-sm whitespace-nowrap transition-colors shrink-0">${p.label}</button>
              `).join("")}
            </div>
            <button id="sort-btn" class="shrink-0 w-9 h-9 rounded-full border border-outline-variant flex items-center justify-center text-on-surface-variant">
              ${UI.icon("sort", 'class="text-[18px]"')}
            </button>
          </div>
        </header>

        <main class="px-margin-mobile space-y-stack-sm mt-stack-sm">
          ${leads.length === 0
            ? UI.EmptyState(
                this.state.search
                  ? { iconName: "search_off", title: "No matches", subtitle: `Nothing found for "${UI.escapeHtml(this.state.search)}".` }
                  : { iconName: "group_add", title: this.state.showArchived ? "No archived leads" : "No leads yet", subtitle: "Add your first lead to start tracking your pipeline.", actionLabel: "Add Lead", actionAttr: 'data-action="open-add-lead"' }
              )
            : leads.map(UI.LeadCard).join("")
          }
        </main>

        <button id="archive-toggle" class="fixed bottom-24 left-4 z-30 px-3 py-1.5 rounded-full bg-surface-container border border-outline-variant text-[11px] text-on-surface-variant font-label-sm">
          ${this.state.showArchived ? "Showing Archived" : "Show Archived"}
        </button>

        ${UI.BottomNav("leads")}
      </div>
    `;

    UI.initBottomNav();
    window.bindLeadCardClicks(app);

    app.querySelector("#leads-search").addEventListener("input", debounce((e) => {
      this.state.search = e.target.value;
      this.render();
    }, 350));

    app.querySelectorAll("[data-pill]").forEach(btn => {
      btn.addEventListener("click", () => {
        this.state.filter = btn.dataset.pill;
        this.render();
      });
    });

    app.querySelector("#archive-toggle").addEventListener("click", () => {
      this.state.showArchived = !this.state.showArchived;
      this.render();
    });

    app.querySelector("#sort-btn").addEventListener("click", () => this.openSortSheet());
    app.querySelector('[data-action="open-add-lead"]')?.addEventListener("click", () => Modals.openAddLead());
  },

  openSortSheet() {
    const options = [
      { key: "follow_up_soonest", label: "Follow-up soonest" },
      { key: "newest", label: "Newest first" },
      { key: "oldest", label: "Oldest first" },
      { key: "priority", label: "Highest priority" },
      { key: "temperature", label: "Temperature" },
      { key: "status", label: "Status" }
    ];
    const root = document.getElementById("modal-root");
    root.innerHTML = `
      <div class="fixed inset-0 z-[60]">
        <div class="sheet-backdrop fixed inset-0 bg-black/60" data-close-sort="1"></div>
        <div class="fixed inset-x-0 bottom-0 bg-surface-container border-t border-outline-variant rounded-t-2xl animate-slide-up">
          <div class="flex h-5 w-full items-center justify-center pt-3 pb-2"><div class="h-1 w-12 rounded-full bg-outline-variant"></div></div>
          <h3 class="px-6 pb-2 font-display font-bold text-lg text-on-background">Sort By</h3>
          <div class="pb-6">
            ${options.map(o => `
              <button data-sort="${o.key}" class="w-full text-left px-6 py-4 flex items-center justify-between ${this.state.sort === o.key ? "text-primary" : "text-on-surface"} hover:bg-surface-container-high">
                ${o.label}
                ${this.state.sort === o.key ? UI.icon("check", 'class="text-[20px]"') : ""}
              </button>`).join("")}
          </div>
        </div>
      </div>`;
    root.querySelector("[data-close-sort]").addEventListener("click", () => { root.innerHTML = ""; });
    root.querySelectorAll("[data-sort]").forEach(btn => {
      btn.addEventListener("click", () => {
        this.state.sort = btn.dataset.sort;
        root.innerHTML = "";
        this.render();
      });
    });
  }
};

function debounce(fn, wait) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), wait);
  };
}

window.LeadsScreen = LeadsScreen;
