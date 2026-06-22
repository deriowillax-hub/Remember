/* ============================================================================
   REMEMBER — Lead Details screen
   ============================================================================ */

const LeadDetailScreen = {
  async render(leadId) {
    const app = document.getElementById("app");
    app.innerHTML = `<div class="flex items-center justify-center min-h-screen">${window.Loading()}</div>`;

    let lead, interactions, sales;
    try {
      [lead, interactions, sales] = await Promise.all([
        LeadsAPI.get(leadId),
        InteractionsAPI.listForLead(leadId),
        SalesAPI.list({ leadId })
      ]);
    } catch (err) {
      console.error(err);
      app.innerHTML = window.ErrorState();
      return;
    }

    const isOpen = lead.status === "open";

    app.innerHTML = `
      <div class="bg-background text-primary min-h-screen flex flex-col relative">
        <div class="flex items-center justify-between p-4 border-b border-outline-variant sticky top-0 bg-background z-10">
          <a href="#/leads" class="flex size-11 items-center justify-center text-primary rounded-full hover:bg-surface-container">
            ${UI.icon("back")}
          </a>
          <div class="flex items-center gap-1">
            ${isOpen ? `<button id="archive-btn" class="flex size-11 items-center justify-center text-on-surface-variant rounded-full hover:bg-surface-container">${UI.icon("archive")}</button>` : ""}
            ${lead.archived ? `<button id="unarchive-btn" class="flex size-11 items-center justify-center text-on-surface-variant rounded-full hover:bg-surface-container">${UI.icon("unarchive")}</button>` : ""}
            <button id="edit-btn" class="flex size-11 items-center justify-center text-primary rounded-full hover:bg-surface-container">${UI.icon("edit")}</button>
          </div>
        </div>

        <main class="flex-1 overflow-y-auto pb-32">
          <section class="px-6 pt-6 pb-8 border-b border-outline-variant relative">
            <div class="flex items-center justify-between">
              <p class="text-on-surface-variant font-medium text-[13px] uppercase tracking-[0.05em]">${UI.escapeHtml(lead.company_name || "No company")}${lead.need ? " · " + UI.escapeHtml(lead.need) : ""}</p>
              <button id="temp-btn" class="flex items-center gap-1.5">
                <span class="w-2 h-2 rounded-full ${UI.tempDotClass(lead.temperature)}"></span>
                <span class="text-[13px] font-medium uppercase tracking-[0.05em] text-on-surface-variant">${UI.tempLabel(lead.temperature)}</span>
              </button>
            </div>
            <h1 class="font-display text-[32px] font-bold leading-tight tracking-[-0.02em] text-primary mt-1">${UI.escapeHtml(lead.name)}</h1>
            <div class="mt-3 flex items-center gap-2">
              <span class="text-[11px] font-bold uppercase px-2.5 py-1 rounded-full border ${UI.statusBadgeClass(lead.status)}">${lead.status}</span>
              ${lead.priority ? `<span class="text-[11px] font-bold uppercase px-2.5 py-1 rounded-full border border-outline-variant text-on-surface-variant">${lead.priority} priority</span>` : ""}
            </div>
            ${lead.budget ? `
            <div class="mt-4 flex">
              <div class="inline-flex items-center justify-center px-4 py-2 rounded-full bg-primary/10 border border-primary/20">
                <span class="font-display font-semibold text-primary text-lg">${UI.fmtMoney(lead.budget)}</span>
              </div>
            </div>` : ""}

            <div class="flex justify-start gap-6 mt-8">
              <a href="tel:${lead.phone}" class="flex flex-col items-center gap-2 group">
                <div class="size-14 rounded-full bg-surface border border-outline-variant flex items-center justify-center text-primary group-hover:border-primary transition-all">${UI.icon("call")}</div>
                <span class="text-[13px] font-medium text-on-surface-variant">Call</span>
              </a>
              <a href="https://wa.me/${lead.phone.replace(/[^0-9]/g, "")}" target="_blank" class="flex flex-col items-center gap-2 group">
                <div class="size-14 rounded-full bg-surface border border-outline-variant flex items-center justify-center text-primary group-hover:border-primary transition-all">${UI.icon("whatsapp")}</div>
                <span class="text-[13px] font-medium text-on-surface-variant">WhatsApp</span>
              </a>
              <button id="followed-up-btn" class="flex flex-col items-center gap-2 group">
                <div class="size-14 rounded-full bg-surface border border-outline-variant flex items-center justify-center text-primary group-hover:border-primary transition-all">${UI.icon("check")}</div>
                <span class="text-[13px] font-medium text-on-surface-variant">Followed Up</span>
              </button>
              <button id="reschedule-btn" class="flex flex-col items-center gap-2 group">
                <div class="size-14 rounded-full bg-surface border border-outline-variant flex items-center justify-center text-primary group-hover:border-primary transition-all">${UI.icon("calendar_today")}</div>
                <span class="text-[13px] font-medium text-on-surface-variant">Reschedule</span>
              </button>
            </div>

            <div class="grid grid-cols-2 gap-3 mt-6 text-sm">
              ${lead.follow_up_date ? `<div><p class="text-on-surface-variant text-xs uppercase tracking-wide mb-0.5">Follow-up</p><p class="text-on-surface font-medium">${UI.fmtDate(lead.follow_up_date)}${lead.follow_up_time ? " · " + UI.fmtTime(lead.follow_up_time) : ""}</p></div>` : ""}
              ${lead.last_contacted_at ? `<div><p class="text-on-surface-variant text-xs uppercase tracking-wide mb-0.5">Last Contacted</p><p class="text-on-surface font-medium">${UI.relativeTime(lead.last_contacted_at)}</p></div>` : ""}
              ${lead.source ? `<div><p class="text-on-surface-variant text-xs uppercase tracking-wide mb-0.5">Source</p><p class="text-on-surface font-medium">${UI.escapeHtml(lead.source)}</p></div>` : ""}
              ${lead.next_action ? `<div><p class="text-on-surface-variant text-xs uppercase tracking-wide mb-0.5">Next Action</p><p class="text-on-surface font-medium">${UI.escapeHtml(lead.next_action)}</p></div>` : ""}
            </div>

            ${lead.notes ? `<div class="mt-5 p-4 rounded-lg bg-surface-container border border-outline-variant"><p class="text-on-surface-variant text-xs uppercase tracking-wide mb-1.5">Notes</p><p class="text-on-surface text-sm whitespace-pre-wrap leading-relaxed">${UI.escapeHtml(lead.notes)}</p></div>` : ""}

            <div class="flex flex-wrap gap-2 mt-5">
              <button id="hot-chip" class="px-3 py-1.5 rounded-full text-xs font-medium border ${lead.temperature === "hot" ? "border-primary text-primary bg-primary/10" : "border-outline-variant text-on-surface-variant"}">Hot</button>
              <button id="warm-chip" class="px-3 py-1.5 rounded-full text-xs font-medium border ${lead.temperature === "warm" ? "border-secondary text-secondary bg-secondary/10" : "border-outline-variant text-on-surface-variant"}">Warm</button>
              <button id="cold-chip" class="px-3 py-1.5 rounded-full text-xs font-medium border ${lead.temperature === "cold" ? "border-outline text-outline bg-outline/10" : "border-outline-variant text-on-surface-variant"}">Cold</button>
            </div>
          </section>

          ${sales.length > 0 ? `
          <section class="p-6 border-b border-outline-variant">
            <h2 class="font-display font-bold text-xl mb-4">Sales History</h2>
            ${sales.map(s => `
              <div class="bg-surface-container border border-outline-variant rounded-md p-4 mb-2 flex justify-between items-center">
                <div>
                  <p class="font-display font-semibold text-on-surface">${UI.fmtMoney(s.amount)} <span class="text-on-surface-variant text-sm font-normal">closed ${UI.fmtDate(s.closed_date)}</span></p>
                  ${s.note ? `<p class="text-on-surface-variant text-sm mt-1">${UI.escapeHtml(s.note)}</p>` : ""}
                </div>
                ${s.profit ? `<span class="text-won text-sm font-bold">+${UI.fmtMoney(s.profit)}</span>` : ""}
              </div>
            `).join("")}
          </section>` : ""}

          <section class="p-6">
            <div class="flex items-center justify-between mb-6">
              <h2 class="font-display font-bold text-xl">Activity</h2>
              <button id="add-note-btn" class="text-primary text-sm font-medium flex items-center gap-1">${UI.icon("note", 'class="text-[18px]"')} Add Note</button>
            </div>
            ${interactions.length === 0
              ? `<p class="text-on-surface-variant text-sm">No activity yet. Calls, notes, and status changes will show up here.</p>`
              : `<div class="relative pl-6 border-l border-outline-variant space-y-6 ml-3">
                  ${interactions.map((it, idx) => `
                    <div class="relative">
                      <div class="absolute -left-[31px] top-1.5 size-3 bg-surface border-2 ${idx === 0 ? "border-primary shadow-[0_0_8px_rgba(255,255,255,0.5)]" : "border-on-surface-variant"} rounded-full z-10"></div>
                      <div class="bg-surface border border-outline-variant rounded-md p-4">
                        <div class="flex justify-between items-start mb-1">
                          <h3 class="font-display font-semibold text-primary text-base capitalize">${interactionTitle(it)}</h3>
                          <span class="text-on-surface-variant text-[12px] shrink-0 ml-2">${UI.relativeTime(it.interaction_date)}</span>
                        </div>
                        ${it.summary ? `<p class="text-on-surface-variant text-sm leading-relaxed whitespace-pre-wrap">${UI.escapeHtml(it.summary)}</p>` : ""}
                      </div>
                    </div>
                  `).join("")}
                </div>`
            }
          </section>
        </main>

        ${isOpen ? `
        <div class="fixed bottom-0 w-full p-4 bg-background/95 backdrop-blur-md border-t border-outline-variant z-20 flex gap-3">
          <button id="lost-btn" class="flex-1 h-14 border border-lost text-lost font-display font-bold rounded-md transition-colors">
            Mark Lost
          </button>
          <button id="won-btn" class="flex-[1.6] h-14 bg-primary text-on-primary font-display font-bold text-[15px] rounded-md shadow-[0_0_15px_rgba(255,255,255,0.15)] flex items-center justify-center gap-2">
            ${UI.icon("check")} Mark Won
          </button>
        </div>` : ""}
      </div>
    `;

    const btn = (id) => app.querySelector(`#${id}`);

    btn("won-btn")?.addEventListener("click", () => Modals.openMarkWon(lead));
    btn("lost-btn")?.addEventListener("click", () => Modals.openMarkLost(lead));
    btn("reschedule-btn")?.addEventListener("click", () => Modals.openReschedule(lead));
    btn("archive-btn")?.addEventListener("click", async () => {
      await LeadsAPI.archive(lead.id);
      UI.toast("Lead archived");
      window.location.hash = "#/leads";
    });
    btn("unarchive-btn")?.addEventListener("click", async () => {
      await LeadsAPI.unarchive(lead.id);
      UI.toast("Lead restored");
      this.render(leadId);
    });
    btn("followed-up-btn")?.addEventListener("click", async () => {
      await LeadsAPI.markFollowedUp(lead.id);
      await InteractionsAPI.add(lead.id, { interaction_type: "follow_up", summary: "Marked as followed up" });
      UI.toast("Marked as followed up", "success");
      this.render(leadId);
    });
    btn("add-note-btn")?.addEventListener("click", () => this.openAddNote(lead.id));
    btn("edit-btn")?.addEventListener("click", () => this.openEdit(lead));

    ["hot", "warm", "cold"].forEach(t => {
      btn(`${t}-chip`)?.addEventListener("click", async () => {
        await LeadsAPI.setTemperature(lead.id, t);
        UI.toast(`Marked ${t}`, "success");
        this.render(leadId);
      });
    });
  },

  openAddNote(leadId) {
    const root = document.getElementById("modal-root");
    root.innerHTML = `
      <div class="fixed inset-0 z-[60]">
        <div class="fixed inset-0 bg-black/60" data-close-note="1"></div>
        <div class="fixed inset-x-0 bottom-0 bg-surface-container border-t border-outline-variant rounded-t-2xl animate-slide-up">
          <div class="flex h-5 w-full items-center justify-center pt-3 pb-2"><div class="h-1 w-12 rounded-full bg-outline-variant"></div></div>
          <h3 class="px-6 font-display font-bold text-lg text-on-background mb-3">Add Note</h3>
          <form id="note-form" class="px-6 pb-6 space-y-4">
            <textarea required autofocus class="w-full px-4 py-3 rounded-lg bg-surface border border-outline-variant text-on-surface resize-none min-h-[120px]" id="note-text" placeholder="What happened?"></textarea>
            <button type="submit" class="w-full h-14 bg-primary text-on-primary font-display font-semibold rounded-lg">Save Note</button>
          </form>
        </div>
      </div>`;
    root.querySelector("[data-close-note]").addEventListener("click", () => { root.innerHTML = ""; });
    root.querySelector("#note-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const text = document.getElementById("note-text").value.trim();
      if (!text) return;
      await InteractionsAPI.add(leadId, { interaction_type: "note", summary: text });
      root.innerHTML = "";
      UI.toast("Note added", "success");
      this.render(leadId);
    });
  },

  openEdit(lead) {
    const root = document.getElementById("modal-root");
    root.innerHTML = `
      <div class="fixed inset-0 z-[60]">
        <div class="fixed inset-0 bg-black/60" data-close-edit="1"></div>
        <div class="fixed inset-x-0 bottom-0 bg-surface-container border-t border-outline-variant rounded-t-2xl animate-slide-up max-h-[90vh] flex flex-col">
          <div class="flex h-5 w-full items-center justify-center pt-3 pb-2 shrink-0"><div class="h-1 w-12 rounded-full bg-outline-variant"></div></div>
          <h3 class="px-6 font-display font-bold text-lg text-on-background mb-3 shrink-0">Edit Lead</h3>
          <form id="edit-form" class="flex-1 overflow-y-auto px-6 pb-6 space-y-4">
            <input class="w-full h-14 px-4 rounded-lg bg-surface border border-outline-variant text-on-surface" id="e-name" value="${UI.escapeHtml(lead.name)}" placeholder="Name"/>
            <input class="w-full h-14 px-4 rounded-lg bg-surface border border-outline-variant text-on-surface" id="e-phone" value="${UI.escapeHtml(lead.phone)}" placeholder="Phone"/>
            <input class="w-full h-14 px-4 rounded-lg bg-surface border border-outline-variant text-on-surface" id="e-company" value="${UI.escapeHtml(lead.company_name || "")}" placeholder="Company"/>
            <div class="grid grid-cols-2 gap-3">
              <input type="date" class="w-full h-14 px-4 rounded-lg bg-surface border border-outline-variant text-on-surface" id="e-date" value="${lead.follow_up_date || ""}"/>
              <input type="time" class="w-full h-14 px-4 rounded-lg bg-surface border border-outline-variant text-on-surface" id="e-time" value="${lead.follow_up_time || ""}"/>
            </div>
            <select id="e-priority" class="w-full h-14 px-4 rounded-lg bg-surface border border-outline-variant text-on-surface text-sm">
              <option value="high" ${lead.priority === "high" ? "selected" : ""}>Priority: High</option>
              <option value="medium" ${lead.priority === "medium" ? "selected" : ""}>Priority: Medium</option>
              <option value="low" ${lead.priority === "low" ? "selected" : ""}>Priority: Low</option>
            </select>
            <textarea class="w-full px-4 py-3 rounded-lg bg-surface border border-outline-variant text-on-surface resize-none min-h-[90px]" id="e-notes" placeholder="Notes">${UI.escapeHtml(lead.notes || "")}</textarea>
            <button type="submit" class="w-full h-14 bg-primary text-on-primary font-display font-semibold rounded-lg">Save Changes</button>
          </form>
        </div>
      </div>`;
    root.querySelector("[data-close-edit]").addEventListener("click", () => { root.innerHTML = ""; });
    root.querySelector("#edit-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        await LeadsAPI.update(lead.id, {
          name: document.getElementById("e-name").value.trim(),
          phone: document.getElementById("e-phone").value.trim(),
          company_name: document.getElementById("e-company").value.trim() || null,
          follow_up_date: document.getElementById("e-date").value || null,
          follow_up_time: document.getElementById("e-time").value || null,
          priority: document.getElementById("e-priority").value,
          notes: document.getElementById("e-notes").value.trim() || null
        });
        root.innerHTML = "";
        UI.toast("Lead updated", "success");
        this.render(lead.id);
      } catch (err) {
        console.error(err);
        UI.toast("Couldn't save changes", "error");
      }
    });
  }
};

function interactionTitle(it) {
  const map = {
    call: "Call", whatsapp: "WhatsApp Message", email: "Email", meeting: "Meeting",
    note: "Note", follow_up: "Followed Up", system: "Status Update"
  };
  return map[it.interaction_type] || it.interaction_type;
}

window.LeadDetailScreen = LeadDetailScreen;
