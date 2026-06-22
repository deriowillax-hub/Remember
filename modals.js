/* ============================================================================
   REMEMBER — Modals (bottom sheets)
   Add Lead / Add Thought / Add Sale / Mark Won / Mark Lost / Reschedule
   ============================================================================ */

function modalRoot() {
  return document.getElementById("modal-root");
}

function closeModal() {
  const root = modalRoot();
  const sheet = root.querySelector(".sheet-panel");
  const backdrop = root.querySelector(".sheet-backdrop");
  if (sheet) sheet.classList.add("slide-down");
  if (backdrop) backdrop.classList.add("opacity-0");
  setTimeout(() => { root.innerHTML = ""; }, 220);
}

function renderSheet(innerHtml, { heightClass = "" } = {}) {
  const root = modalRoot();
  root.innerHTML = `
    <div class="fixed inset-0 z-[60]">
      <div class="sheet-backdrop fixed inset-0 bg-black/60 transition-opacity duration-200" data-close="1"></div>
      <div class="sheet-panel fixed inset-x-0 bottom-0 ${heightClass} bg-surface-container border-t border-outline-variant rounded-t-2xl flex flex-col animate-slide-up max-h-[90vh]">
        <div class="flex h-5 w-full items-center justify-center pt-3 pb-2 shrink-0">
          <div class="h-1 w-12 rounded-full bg-outline-variant"></div>
        </div>
        ${innerHtml}
      </div>
    </div>`;
  root.querySelectorAll("[data-close]").forEach(el => el.addEventListener("click", closeModal));
}

/* ----------------------------------------------------------------------------
   ADD LEAD
   ---------------------------------------------------------------------------- */
function openAddLead(prefill = {}) {
  renderSheet(`
    <div class="px-6 py-2 flex items-center justify-between shrink-0">
      <h1 class="text-2xl font-bold font-display tracking-tight text-on-surface">New Lead</h1>
      <button data-close="1" class="text-on-surface-variant hover:text-on-surface transition-colors">${UI.icon("close")}</button>
    </div>
    <form id="add-lead-form" class="flex-1 overflow-y-auto px-6 pt-4 pb-6 space-y-5">
      <div class="relative h-16 w-full group">
        <input required class="floating-input w-full h-full px-4 text-on-surface placeholder-transparent focus:ring-0" id="f-name" placeholder="Lead Name" type="text" value="${UI.escapeHtml(prefill.name || "")}"/>
        <label class="floating-label font-body-md text-base" for="f-name">Lead Name *</label>
      </div>
      <div class="relative h-16 w-full group">
        <input required class="floating-input w-full h-full px-4 text-on-surface placeholder-transparent focus:ring-0" id="f-phone" placeholder="Phone Number" type="tel"/>
        <label class="floating-label font-body-md text-base" for="f-phone">Phone Number *</label>
      </div>

      <div class="grid grid-cols-2 gap-3">
        <div class="relative h-16 w-full group">
          <input required class="floating-input w-full h-full px-4 text-on-surface placeholder-transparent focus:ring-0" id="f-followup-date" placeholder="Follow-up Date" type="date" value="${UI.todayISO()}"/>
          <label class="floating-label font-body-md text-xs !top-2" for="f-followup-date">Follow-up Date *</label>
        </div>
        <div class="relative h-16 w-full group">
          <input class="floating-input w-full h-full px-4 text-on-surface placeholder-transparent focus:ring-0" id="f-followup-time" placeholder="Time" type="time"/>
          <label class="floating-label font-body-md text-xs !top-2" for="f-followup-time">Time</label>
        </div>
      </div>

      <div>
        <p class="text-sm font-medium text-on-surface-variant mb-3 uppercase tracking-wider">Temperature</p>
        <div class="flex gap-3">
          ${["hot", "warm", "cold"].map(t => `
            <div class="flex-1">
              <input ${t === "warm" ? "checked" : ""} class="hidden temp-radio" id="temp-${t}" name="temperature" type="radio" value="${t}"/>
              <label class="flex flex-col items-center justify-center py-3 border border-outline-variant rounded-lg cursor-pointer transition-all hover:bg-surface-container-high text-on-surface-variant" for="temp-${t}">
                ${UI.icon(t === "hot" ? "fire" : t === "warm" ? "sun" : "snow", `style="font-variation-settings: 'FILL' 1;"`)}
                <span class="font-display font-medium text-sm mt-1">${t[0].toUpperCase() + t.slice(1)}</span>
              </label>
            </div>`).join("")}
        </div>
      </div>

      <details class="group">
        <summary class="text-sm font-medium text-primary cursor-pointer list-none flex items-center gap-1">
          More details <span class="material-symbols-outlined text-[18px] transition-transform group-open:rotate-180">expand_more</span>
        </summary>
        <div class="mt-4 space-y-5">
          <div class="relative h-16 w-full group">
            <input class="floating-input w-full h-full px-4 text-on-surface placeholder-transparent focus:ring-0" id="f-company" placeholder="Company" type="text"/>
            <label class="floating-label font-body-md text-base" for="f-company">Company / Business</label>
          </div>
          <div class="relative h-16 w-full group">
            <input class="floating-input w-full h-full px-4 text-on-surface placeholder-transparent focus:ring-0" id="f-source" placeholder="Source" type="text"/>
            <label class="floating-label font-body-md text-base" for="f-source">Lead Source</label>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <select id="f-priority" class="floating-select w-full h-14 px-4 rounded-lg bg-surface-container border border-outline-variant text-on-surface text-sm">
              <option value="medium">Priority: Medium</option>
              <option value="high">Priority: High</option>
              <option value="low">Priority: Low</option>
            </select>
            <div class="relative h-14 w-full group">
              <span class="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none">$</span>
              <input class="w-full h-full pl-8 pr-3 rounded-lg bg-surface-container border border-outline-variant text-on-surface text-sm" id="f-budget" placeholder="Budget" type="number"/>
            </div>
          </div>
          <textarea class="w-full px-4 py-3 rounded-lg bg-surface-container border border-outline-variant text-on-surface placeholder-on-surface-variant text-sm resize-none min-h-[90px]" id="f-need" placeholder="What does this lead need?"></textarea>
          <textarea class="w-full px-4 py-3 rounded-lg bg-surface-container border border-outline-variant text-on-surface placeholder-on-surface-variant text-sm resize-none min-h-[90px]" id="f-notes" placeholder="Notes..."></textarea>
        </div>
      </details>

      <div class="flex gap-3 pt-2">
        <button type="button" id="save-add-another" class="flex-1 h-14 border border-outline-variant text-on-surface font-display font-semibold rounded-lg active:scale-[0.98] transition-all">
          Save &amp; Add Another
        </button>
        <button type="submit" class="flex-[1.4] h-14 bg-primary text-on-primary font-display font-semibold text-base rounded-lg shadow-[0_0_20px_rgba(255,255,255,0.15)] active:scale-[0.98] transition-all flex items-center justify-center gap-2">
          ${UI.icon("check")} Save Lead
        </button>
      </div>
    </form>
  `, { heightClass: "" });

  const form = document.getElementById("add-lead-form");
  const submit = async (addAnother) => {
    const name = document.getElementById("f-name").value.trim();
    const phone = document.getElementById("f-phone").value.trim();
    const followDate = document.getElementById("f-followup-date").value;
    if (!name || !phone || !followDate) {
      UI.toast("Name, phone, and follow-up date are required", "error");
      return;
    }
    const temperature = form.querySelector('input[name="temperature"]:checked')?.value || "warm";
    const payload = {
      name, phone,
      follow_up_date: followDate,
      follow_up_time: document.getElementById("f-followup-time").value || null,
      temperature,
      priority: document.getElementById("f-priority").value,
      budget: document.getElementById("f-budget").value || null,
      company_name: document.getElementById("f-company").value.trim() || null,
      source: document.getElementById("f-source").value.trim() || null,
      need: document.getElementById("f-need").value.trim() || null,
      notes: document.getElementById("f-notes").value.trim() || null
    };
    try {
      await LeadsAPI.create(payload);
      UI.toast(`${name} added`, "success");
      if (addAnother) {
        closeModal();
        setTimeout(() => openAddLead(), 240);
      } else {
        closeModal();
      }
      window.Router?.refreshCurrentScreen?.();
    } catch (err) {
      console.error(err);
      UI.toast("Couldn't save lead. Try again.", "error");
    }
  };

  form.addEventListener("submit", (e) => { e.preventDefault(); submit(false); });
  document.getElementById("save-add-another").addEventListener("click", () => submit(true));
}

/* ----------------------------------------------------------------------------
   ADD THOUGHT
   ---------------------------------------------------------------------------- */
function openAddThought(prefill = {}) {
  renderSheet(`
    <div class="px-6 py-2 flex items-center justify-between shrink-0">
      <h1 class="text-2xl font-bold font-display tracking-tight text-on-surface">New Thought</h1>
      <button data-close="1" class="text-on-surface-variant hover:text-on-surface transition-colors">${UI.icon("close")}</button>
    </div>
    <form id="add-thought-form" class="flex-1 overflow-y-auto px-6 pt-4 pb-6 space-y-4">
      <input class="w-full px-4 py-3 rounded-lg bg-surface-container border border-outline-variant text-on-surface placeholder-on-surface-variant font-display font-semibold" id="t-title" placeholder="Title (optional)" type="text" value="${UI.escapeHtml(prefill.title || "")}"/>
      <textarea required autofocus class="w-full px-4 py-3 rounded-lg bg-surface-container border border-outline-variant text-on-surface placeholder-on-surface-variant resize-none min-h-[180px]" id="t-body" placeholder="What's on your mind?">${UI.escapeHtml(prefill.body || "")}</textarea>
      <input class="w-full px-4 py-3 rounded-lg bg-surface-container border border-outline-variant text-on-surface placeholder-on-surface-variant text-sm" id="t-tags" placeholder="Tags, comma separated"/>
      <button type="submit" class="w-full h-14 bg-primary text-on-primary font-display font-semibold text-base rounded-lg active:scale-[0.98] transition-all flex items-center justify-center gap-2">
        ${UI.icon("check")} Save Thought
      </button>
    </form>
  `);

  document.getElementById("add-thought-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const body = document.getElementById("t-body").value.trim();
    if (!body) { UI.toast("Thought can't be empty", "error"); return; }
    const tags = document.getElementById("t-tags").value.split(",").map(t => t.trim()).filter(Boolean);
    try {
      await ThoughtsAPI.create({ title: document.getElementById("t-title").value.trim() || null, body, tags });
      UI.toast("Thought saved", "success");
      closeModal();
      window.Router?.refreshCurrentScreen?.();
    } catch (err) {
      console.error(err);
      UI.toast("Couldn't save thought", "error");
    }
  });
}

/* ----------------------------------------------------------------------------
   ADD SALE (standalone, no lead required)
   ---------------------------------------------------------------------------- */
async function openAddSale() {
  let leads = [];
  try { leads = await LeadsAPI.list({ status: "open", archived: false }); } catch (e) { /* ignore */ }

  renderSheet(`
    <div class="px-6 py-2 flex items-center justify-between shrink-0">
      <h1 class="text-2xl font-bold font-display tracking-tight text-on-surface">Log Sale</h1>
      <button data-close="1" class="text-on-surface-variant hover:text-on-surface transition-colors">${UI.icon("close")}</button>
    </div>
    <form id="add-sale-form" class="flex-1 overflow-y-auto px-6 pt-4 pb-6 space-y-4">
      <select id="s-lead" class="w-full h-14 px-4 rounded-lg bg-surface-container border border-outline-variant text-on-surface text-sm">
        <option value="">No linked lead</option>
        ${leads.map(l => `<option value="${l.id}">${UI.escapeHtml(l.name)}${l.company_name ? " — " + UI.escapeHtml(l.company_name) : ""}</option>`).join("")}
      </select>
      <div class="grid grid-cols-2 gap-3">
        <div class="relative h-16 group">
          <span class="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none">$</span>
          <input required class="w-full h-full pl-8 pr-3 rounded-lg bg-surface-container border border-outline-variant text-on-surface" id="s-amount" placeholder="Amount" type="number" step="0.01"/>
        </div>
        <div class="relative h-16 group">
          <span class="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none">$</span>
          <input class="w-full h-full pl-8 pr-3 rounded-lg bg-surface-container border border-outline-variant text-on-surface" id="s-profit" placeholder="Profit" type="number" step="0.01"/>
        </div>
      </div>
      <input class="w-full h-14 px-4 rounded-lg bg-surface-container border border-outline-variant text-on-surface" id="s-date" type="date" value="${UI.todayISO()}"/>
      <textarea class="w-full px-4 py-3 rounded-lg bg-surface-container border border-outline-variant text-on-surface placeholder-on-surface-variant resize-none min-h-[80px]" id="s-note" placeholder="Note (optional)"></textarea>
      <button type="submit" class="w-full h-14 bg-primary text-on-primary font-display font-semibold text-base rounded-lg active:scale-[0.98] transition-all flex items-center justify-center gap-2">
        ${UI.icon("money")} Save Sale
      </button>
    </form>
  `);

  document.getElementById("add-sale-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const amount = document.getElementById("s-amount").value;
    if (!amount || isNaN(Number(amount))) { UI.toast("Enter a valid sale amount", "error"); return; }
    try {
      await SalesAPI.create({
        lead_id: document.getElementById("s-lead").value || null,
        amount,
        profit: document.getElementById("s-profit").value || 0,
        closed_date: document.getElementById("s-date").value || UI.todayISO(),
        note: document.getElementById("s-note").value.trim() || null
      });
      UI.toast("Sale logged", "success");
      closeModal();
      window.Router?.refreshCurrentScreen?.();
    } catch (err) {
      console.error(err);
      UI.toast("Couldn't save sale", "error");
    }
  });
}

/* ----------------------------------------------------------------------------
   MARK WON
   ---------------------------------------------------------------------------- */
function openMarkWon(lead) {
  renderSheet(`
    <div class="px-6 py-2 flex items-center justify-between shrink-0">
      <h1 class="text-2xl font-bold font-display tracking-tight text-won">Mark as Won 🎉</h1>
      <button data-close="1" class="text-on-surface-variant hover:text-on-surface transition-colors">${UI.icon("close")}</button>
    </div>
    <form id="won-form" class="flex-1 overflow-y-auto px-6 pt-4 pb-6 space-y-4">
      <p class="text-sm text-on-surface-variant">Closing out <span class="text-on-surface font-semibold">${UI.escapeHtml(lead.name)}</span> as a win.</p>
      <div class="grid grid-cols-2 gap-3">
        <div class="relative h-16 group">
          <span class="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none">$</span>
          <input required class="w-full h-full pl-8 pr-3 rounded-lg bg-surface-container border border-outline-variant text-on-surface" id="w-amount" placeholder="Sale Amount" type="number" step="0.01" value="${lead.budget || ""}"/>
        </div>
        <div class="relative h-16 group">
          <span class="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none">$</span>
          <input class="w-full h-full pl-8 pr-3 rounded-lg bg-surface-container border border-outline-variant text-on-surface" id="w-profit" placeholder="Profit" type="number" step="0.01"/>
        </div>
      </div>
      <textarea class="w-full px-4 py-3 rounded-lg bg-surface-container border border-outline-variant text-on-surface placeholder-on-surface-variant resize-none min-h-[80px]" id="w-note" placeholder="Closing note (optional)"></textarea>
      <button type="submit" class="w-full h-14 bg-won text-on-primary font-display font-semibold text-base rounded-lg active:scale-[0.98] transition-all flex items-center justify-center gap-2">
        ${UI.icon("check")} Confirm Win
      </button>
    </form>
  `);

  document.getElementById("won-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const amount = document.getElementById("w-amount").value;
    if (!amount) { UI.toast("Sale amount is required", "error"); return; }
    try {
      await LeadsAPI.markWon(lead.id, {
        amount,
        profit: document.getElementById("w-profit").value || 0,
        note: document.getElementById("w-note").value.trim() || null
      });
      UI.toast(`${lead.name} marked as Won!`, "success");
      closeModal();
      window.Router?.refreshCurrentScreen?.();
    } catch (err) {
      console.error(err);
      UI.toast("Couldn't update lead", "error");
    }
  });
}

/* ----------------------------------------------------------------------------
   MARK LOST
   ---------------------------------------------------------------------------- */
function openMarkLost(lead) {
  renderSheet(`
    <div class="px-6 py-2 flex items-center justify-between shrink-0">
      <h1 class="text-2xl font-bold font-display tracking-tight text-lost">Mark as Lost</h1>
      <button data-close="1" class="text-on-surface-variant hover:text-on-surface transition-colors">${UI.icon("close")}</button>
    </div>
    <form id="lost-form" class="flex-1 overflow-y-auto px-6 pt-4 pb-6 space-y-4">
      <p class="text-sm text-on-surface-variant">Marking <span class="text-on-surface font-semibold">${UI.escapeHtml(lead.name)}</span> as lost. No worries — on to the next.</p>
      <select id="l-reason" class="w-full h-14 px-4 rounded-lg bg-surface-container border border-outline-variant text-on-surface text-sm">
        <option value="Price too high">Price too high</option>
        <option value="Chose competitor">Chose competitor</option>
        <option value="No budget">No budget</option>
        <option value="Went silent">Went silent / unresponsive</option>
        <option value="Not a fit">Not a fit</option>
        <option value="Other">Other</option>
      </select>
      <textarea class="w-full px-4 py-3 rounded-lg bg-surface-container border border-outline-variant text-on-surface placeholder-on-surface-variant resize-none min-h-[80px]" id="l-note" placeholder="Add detail (optional)"></textarea>
      <button type="submit" class="w-full h-14 border border-lost text-lost font-display font-semibold text-base rounded-lg active:scale-[0.98] transition-all">
        Confirm Lost
      </button>
    </form>
  `);

  document.getElementById("lost-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const reason = document.getElementById("l-reason").value;
    const note = document.getElementById("l-note").value.trim();
    const combined = note ? `${reason}: ${note}` : reason;
    try {
      await LeadsAPI.markLost(lead.id, combined);
      UI.toast(`${lead.name} marked as Lost`, "default");
      closeModal();
      window.Router?.refreshCurrentScreen?.();
    } catch (err) {
      console.error(err);
      UI.toast("Couldn't update lead", "error");
    }
  });
}

/* ----------------------------------------------------------------------------
   RESCHEDULE FOLLOW-UP
   ---------------------------------------------------------------------------- */
function openReschedule(lead) {
  renderSheet(`
    <div class="px-6 py-2 flex items-center justify-between shrink-0">
      <h1 class="text-2xl font-bold font-display tracking-tight text-on-surface">Reschedule</h1>
      <button data-close="1" class="text-on-surface-variant hover:text-on-surface transition-colors">${UI.icon("close")}</button>
    </div>
    <form id="resched-form" class="flex-1 overflow-y-auto px-6 pt-4 pb-6 space-y-4">
      <input required class="w-full h-14 px-4 rounded-lg bg-surface-container border border-outline-variant text-on-surface" id="r-date" type="date" value="${lead.follow_up_date || UI.todayISO()}"/>
      <input class="w-full h-14 px-4 rounded-lg bg-surface-container border border-outline-variant text-on-surface" id="r-time" type="time" value="${lead.follow_up_time || ""}"/>
      <button type="submit" class="w-full h-14 bg-primary text-on-primary font-display font-semibold text-base rounded-lg active:scale-[0.98] transition-all">
        Save New Time
      </button>
    </form>
  `);

  document.getElementById("resched-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      await LeadsAPI.reschedule(lead.id, document.getElementById("r-date").value, document.getElementById("r-time").value || null);
      UI.toast("Follow-up rescheduled", "success");
      closeModal();
      window.Router?.refreshCurrentScreen?.();
    } catch (err) {
      console.error(err);
      UI.toast("Couldn't reschedule", "error");
    }
  });
}

window.Modals = { openAddLead, openAddThought, openAddSale, openMarkWon, openMarkLost, openReschedule, closeModal };
