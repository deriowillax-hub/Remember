/* ============================================================================
   REMEMBER — Thoughts screen
   ============================================================================ */

const ThoughtsScreen = {
  state: { search: "", showArchived: false },

  async render() {
    const app = document.getElementById("app");
    app.innerHTML = `<div class="flex items-center justify-center min-h-screen">${window.Loading()}</div>`;

    let thoughts;
    try {
      thoughts = await ThoughtsAPI.list({ archived: this.state.showArchived, search: this.state.search || undefined });
    } catch (err) {
      console.error(err);
      app.innerHTML = window.ErrorState();
      return;
    }

    app.innerHTML = `
      <div class="bg-background min-h-screen flex flex-col relative">
        <header class="sticky top-0 z-10 bg-background/90 backdrop-blur-md border-b border-outline-variant px-margin-mobile py-5">
          <div class="flex items-center justify-between mb-3">
            <h1 class="text-on-background font-headline-md font-bold">Thoughts &amp; Sparks</h1>
            <button id="archive-toggle" class="text-[11px] px-3 py-1.5 rounded-full bg-surface-container border border-outline-variant text-on-surface-variant font-label-sm">
              ${this.state.showArchived ? "Archived" : "Active"}
            </button>
          </div>
          <div class="relative">
            <span class="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-outline text-[20px]">search</span>
            <input id="thoughts-search" class="w-full bg-surface-container border border-outline-variant rounded-xl h-11 pl-11 pr-4 text-on-surface placeholder-outline focus:border-primary outline-none transition-colors text-sm" placeholder="Search thoughts..." value="${UI.escapeHtml(this.state.search)}"/>
          </div>
        </header>

        <main class="flex-1 px-margin-mobile py-6 flex flex-col gap-stack-md pb-32">
          ${thoughts.length === 0
            ? UI.EmptyState(
                this.state.search
                  ? { iconName: "search_off", title: "No matches", subtitle: "Try a different search term." }
                  : { iconName: "lightbulb", title: "No thoughts yet", subtitle: "Capture ideas, reflections, and notes from calls before they slip away.", actionLabel: "Add Thought", actionAttr: 'data-action="open-add-thought"' }
              )
            : thoughts.map(thoughtCard).join("")
          }
        </main>

        ${UI.BottomNav("thoughts")}
      </div>
    `;

    UI.initBottomNav();

    app.querySelector("#thoughts-search").addEventListener("input", debounce((e) => {
      this.state.search = e.target.value;
      this.render();
    }, 350));

    app.querySelector("#archive-toggle").addEventListener("click", () => {
      this.state.showArchived = !this.state.showArchived;
      this.render();
    });

    app.querySelector('[data-action="open-add-thought"]')?.addEventListener("click", () => Modals.openAddThought());

    app.querySelectorAll(".thought-card").forEach(card => {
      let pressTimer;
      const id = card.dataset.thoughtId;
      const start = () => { pressTimer = setTimeout(() => this.openContextMenu(id), 450); };
      const cancel = () => clearTimeout(pressTimer);
      card.addEventListener("mousedown", start);
      card.addEventListener("touchstart", start);
      card.addEventListener("mouseup", cancel);
      card.addEventListener("mouseleave", cancel);
      card.addEventListener("touchend", cancel);
      card.querySelector(".more-btn")?.addEventListener("click", (e) => {
        e.stopPropagation();
        this.openContextMenu(id);
      });
      card.addEventListener("click", (e) => {
        if (e.target.closest(".more-btn")) return;
        this.openFullView(id);
      });
    });
  },

  async openFullView(id) {
    let thought;
    try { thought = await ThoughtsAPI.get(id); } catch (e) { UI.toast("Couldn't load thought", "error"); return; }
    const root = document.getElementById("modal-root");
    root.innerHTML = `
      <div class="fixed inset-0 z-[60]">
        <div class="fixed inset-0 bg-black/60" data-close-tv="1"></div>
        <div class="fixed inset-x-0 bottom-0 bg-surface-container border-t border-outline-variant rounded-t-2xl animate-slide-up max-h-[85vh] flex flex-col">
          <div class="flex h-5 w-full items-center justify-center pt-3 pb-2 shrink-0"><div class="h-1 w-12 rounded-full bg-outline-variant"></div></div>
          <div class="px-6 pb-2 flex items-center justify-between shrink-0">
            <span class="text-on-surface-variant text-xs font-label-sm uppercase">${UI.relativeTime(thought.created_at)}</span>
            <button data-close-tv="1" class="text-on-surface-variant">${UI.icon("close")}</button>
          </div>
          <div class="flex-1 overflow-y-auto px-6 pb-6">
            ${thought.title ? `<h2 class="font-display font-bold text-xl text-on-background mb-3">${UI.escapeHtml(thought.title)}</h2>` : ""}
            <p class="text-on-surface whitespace-pre-wrap leading-relaxed">${UI.escapeHtml(thought.body)}</p>
            ${thought.tags?.length ? `<div class="flex gap-2 mt-4">${thought.tags.map(t => `<span class="px-2.5 py-1 rounded text-xs bg-secondary-container text-on-secondary-container font-label-sm">${UI.escapeHtml(t)}</span>`).join("")}</div>` : ""}
          </div>
        </div>
      </div>`;
    root.querySelectorAll("[data-close-tv]").forEach(el => el.addEventListener("click", () => { root.innerHTML = ""; }));
  },

  openContextMenu(id) {
    const root = document.getElementById("modal-root");
    root.innerHTML = `
      <div class="fixed inset-0 z-[60] flex items-end justify-center pb-8 px-4">
        <div class="fixed inset-0 bg-black/60" data-close-ctx="1"></div>
        <div class="bg-surface-container border border-outline-variant rounded-xl w-full max-w-sm overflow-hidden relative animate-slide-up">
          <div class="w-10 h-1 bg-outline-variant rounded-full mx-auto my-3"></div>
          <button data-act="pin" class="w-full text-left px-6 py-4 text-on-surface hover:bg-surface-container-high flex items-center gap-3">${UI.icon("pin")} Pin / Unpin</button>
          <button data-act="archive" class="w-full text-left px-6 py-4 text-on-surface hover:bg-surface-container-high flex items-center gap-3">${UI.icon("archive")} ${this.state.showArchived ? "Unarchive" : "Archive"}</button>
          <button data-act="delete" class="w-full text-left px-6 py-4 text-error hover:bg-surface-container-high flex items-center gap-3">${UI.icon("delete")} Delete Thought</button>
        </div>
      </div>`;
    root.querySelector("[data-close-ctx]").addEventListener("click", () => { root.innerHTML = ""; });

    root.querySelector('[data-act="pin"]').addEventListener("click", async () => {
      const t = await ThoughtsAPI.get(id);
      await ThoughtsAPI.togglePin(id, !t.pinned);
      root.innerHTML = "";
      this.render();
    });
    root.querySelector('[data-act="archive"]').addEventListener("click", async () => {
      if (this.state.showArchived) await ThoughtsAPI.update(id, { archived: false });
      else await ThoughtsAPI.archive(id);
      root.innerHTML = "";
      UI.toast("Updated", "success");
      this.render();
    });
    root.querySelector('[data-act="delete"]').addEventListener("click", async () => {
      await ThoughtsAPI.delete(id);
      root.innerHTML = "";
      UI.toast("Thought deleted");
      this.render();
    });
  }
};

function thoughtCard(t) {
  const preview = t.body.length > 160 ? t.body.slice(0, 160) + "…" : t.body;
  return `
    <article class="thought-card bg-surface-container border border-outline-variant rounded-xl overflow-hidden flex cursor-pointer select-none relative group" data-thought-id="${t.id}">
      <div class="w-1 ${t.pinned ? "bg-primary" : "bg-outline-variant"} shrink-0"></div>
      <div class="p-4 flex-1 flex flex-col gap-stack-sm min-w-0">
        <div class="flex justify-between items-start mb-1">
          <div class="flex items-center gap-2 min-w-0">
            ${t.pinned ? `<span class="material-symbols-outlined text-[14px] text-primary">push_pin</span>` : ""}
            <span class="text-on-surface-variant font-label-sm uppercase truncate">${UI.relativeTime(t.created_at)}</span>
          </div>
          <button class="more-btn text-on-surface-variant hover:text-on-surface shrink-0">${UI.icon("more", 'class="text-[18px]"')}</button>
        </div>
        ${t.title ? `<p class="text-on-surface font-display font-bold truncate">${UI.escapeHtml(t.title)}</p>` : ""}
        <p class="text-on-surface font-body-md text-sm leading-relaxed">${UI.escapeHtml(preview)}</p>
      </div>
    </article>`;
}

function debounce(fn, wait) {
  let t;
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), wait); };
}

window.ThoughtsScreen = ThoughtsScreen;
