/* ============================================================================
   REMEMBER — Shared UI components
   Plain template-string components, no framework. Kept tiny on purpose.
   ============================================================================ */

const ICONS = {
  today: "calendar_today",
  leads: "group",
  thoughts: "bolt",
  analytics: "bar_chart",
  settings: "settings",
  add: "add",
  call: "call",
  whatsapp: "chat",
  edit: "edit",
  back: "arrow_back",
  close: "close",
  check: "check_circle",
  fire: "local_fire_department",
  sun: "wb_sunny",
  snow: "ac_unit",
  archive: "archive",
  unarchive: "unarchive",
  pin: "push_pin",
  delete: "delete",
  search: "search",
  filter: "filter_list",
  sort: "sort",
  money: "attach_money",
  trend: "trending_up",
  warning: "warning",
  logout: "logout",
  export: "download",
  sync: "sync",
  celebrate: "celebration",
  more: "more_horiz",
  note: "edit_note"
};

function icon(name, opts = "") {
  return `<span class="material-symbols-outlined" ${opts}>${ICONS[name] || name}</span>`;
}

function tempDotClass(temp) {
  if (temp === "hot") return "bg-primary shadow-[0_0_8px_rgba(255,255,255,0.8)]";
  if (temp === "warm") return "bg-secondary shadow-[0_0_8px_rgba(191,198,220,0.8)]";
  return "bg-outline shadow-[0_0_8px_rgba(141,145,148,0.5)]";
}

function tempLabel(temp) {
  return { hot: "Hot", warm: "Warm", cold: "Cold" }[temp] || temp;
}

function statusBadgeClass(status) {
  if (status === "won") return "text-won border-won/30 bg-won/10";
  if (status === "lost") return "text-lost border-lost/30 bg-lost/10";
  if (status === "archived") return "text-on-surface-variant border-outline-variant bg-surface-container-high";
  return "text-primary border-primary/30 bg-primary/10";
}

function initials(name) {
  if (!name) return "??";
  return name.trim().split(/\s+/).slice(0, 2).map(p => p[0]?.toUpperCase() || "").join("");
}

function fmtMoney(n) {
  const num = Number(n) || 0;
  return "$" + num.toLocaleString(undefined, { maximumFractionDigits: 0 });
}

function fmtDate(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr + (dateStr.length === 10 ? "T00:00:00" : ""));
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(d);
  target.setHours(0, 0, 0, 0);
  const diffDays = Math.round((target - today) / 86400000);

  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Tomorrow";
  if (diffDays === -1) return "Yesterday";
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function fmtTime(timeStr) {
  if (!timeStr) return "";
  const [h, m] = timeStr.split(":").map(Number);
  const period = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 || 12;
  return `${hour12}:${String(m).padStart(2, "0")} ${period}`;
}

function relativeTime(isoStr) {
  if (!isoStr) return "";
  const diff = Date.now() - new Date(isoStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days}d ago`;
  return new Date(isoStr).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

/* ----------------------------------------------------------------------------
   Bottom Navigation — single shared definition for every screen
   ---------------------------------------------------------------------------- */
function BottomNav(active) {
  const items = [
    { key: "today", label: "Today", icon: ICONS.today, href: "#/today" },
    { key: "leads", label: "Leads", icon: ICONS.leads, href: "#/leads" },
    { key: "__fab__", label: "", icon: "", href: "" },
    { key: "thoughts", label: "Thoughts", icon: ICONS.thoughts, href: "#/thoughts" },
    { key: "analytics", label: "Analytics", icon: ICONS.analytics, href: "#/analytics" }
  ];
  // settings folded in as 6th when space allows; keep 5-slot layout w/ settings replacing analytics on narrow? -> we use 6 items, FAB overlaps center
  const allItems = [
    { key: "today", label: "Today", icon: ICONS.today, href: "#/today" },
    { key: "leads", label: "Leads", icon: ICONS.leads, href: "#/leads" },
    { key: "thoughts", label: "Thoughts", icon: ICONS.thoughts, href: "#/thoughts" },
    { key: "analytics", label: "Analytics", icon: ICONS.analytics, href: "#/analytics" },
    { key: "settings", label: "Settings", icon: ICONS.settings, href: "#/settings" }
  ];

  const left = allItems.slice(0, 2);
  const right = allItems.slice(2);

  const renderItem = (item) => {
    const isActive = item.key === active;
    return `
      <a href="${item.href}" class="flex flex-1 flex-col items-center justify-center gap-1 ${isActive ? "text-primary" : "text-on-surface-variant"} transition-colors">
        <span class="material-symbols-outlined text-[22px]" style="font-variation-settings: 'FILL' ${isActive ? 1 : 0};">${item.icon}</span>
        <span class="text-[10px] font-bold font-display ${isActive ? "" : "opacity-0 h-0"}">${item.label}</span>
      </a>`;
  };

  return `
    <div class="fixed bottom-0 left-0 right-0 z-50">
      <div class="absolute left-1/2 -top-7 -translate-x-1/2 z-20" id="fab-wrapper">
        <button id="fab-btn" class="w-16 h-16 bg-primary rounded-full flex items-center justify-center text-on-primary shadow-[0_8px_24px_rgba(255,255,255,0.25)] border-4 border-background transition-transform active:scale-95">
          <span class="material-symbols-outlined text-3xl fab-icon">add</span>
        </button>
      </div>
      <div id="speed-dial" class="absolute bottom-24 left-0 right-0 flex flex-col items-center gap-3 pointer-events-none">
        <button data-action="open-add-sale" class="speed-dial-item bg-surface-container border border-outline-variant text-on-background font-display font-bold px-6 py-3 rounded-full flex items-center gap-2 shadow-lg whitespace-nowrap">
          ${icon("money", 'class="text-primary text-[20px]"')} Log Sale
        </button>
        <button data-action="open-add-thought" class="speed-dial-item bg-surface-container border border-outline-variant text-on-background font-display font-bold px-6 py-3 rounded-full flex items-center gap-2 shadow-lg whitespace-nowrap">
          ${icon("thoughts", 'class="text-secondary text-[20px]"')} Add Thought
        </button>
        <button data-action="open-add-lead" class="speed-dial-item bg-surface-container border border-outline-variant text-on-background font-display font-bold px-6 py-3 rounded-full flex items-center gap-2 shadow-lg whitespace-nowrap">
          ${icon("leads", 'class="text-primary text-[20px]"')} Add Lead
        </button>
      </div>
      <div class="flex h-20 w-full bg-surface-container border-t border-outline-variant px-2 pb-2 pt-2">
        ${left.map(renderItem).join("")}
        <div class="flex-1"></div>
        ${right.map(renderItem).join("")}
      </div>
    </div>`;
}

function initBottomNav() {
  const fab = document.getElementById("fab-btn");
  const dial = document.getElementById("speed-dial");
  if (!fab || !dial) return;

  fab.addEventListener("click", (e) => {
    e.stopPropagation();
    const open = dial.classList.toggle("speed-dial-open");
    fab.querySelector(".fab-icon").style.transform = open ? "rotate(45deg)" : "rotate(0)";
  });

  document.addEventListener("click", (e) => {
    if (dial.classList.contains("speed-dial-open") && !dial.contains(e.target) && !fab.contains(e.target)) {
      dial.classList.remove("speed-dial-open");
      fab.querySelector(".fab-icon").style.transform = "rotate(0)";
    }
  });

  dial.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-action]");
    if (!btn) return;
    dial.classList.remove("speed-dial-open");
    fab.querySelector(".fab-icon").style.transform = "rotate(0)";
    const action = btn.dataset.action;
    if (action === "open-add-lead") window.Modals.openAddLead();
    if (action === "open-add-thought") window.Modals.openAddThought();
    if (action === "open-add-sale") window.Modals.openAddSale();
  });
}

/* ----------------------------------------------------------------------------
   Lead card (used in Leads list, Today screen, etc.)
   ---------------------------------------------------------------------------- */
function LeadCard(lead) {
  const followUp = lead.follow_up_date
    ? `${fmtDate(lead.follow_up_date)}${lead.follow_up_time ? " · " + fmtTime(lead.follow_up_time) : ""}`
    : "No follow-up set";
  const isOverdue = lead.status === "open" && lead.follow_up_date && lead.follow_up_date < todayISO();

  return `
    <div class="lead-card relative overflow-hidden rounded-xl bg-surface-container border ${isOverdue ? "border-error/50" : "border-outline-variant"} p-3 flex items-center transition-transform active:scale-[0.98] cursor-pointer" data-lead-id="${lead.id}">
      <div class="w-12 h-12 rounded-full bg-surface-container-high flex items-center justify-center text-on-surface font-display font-bold mr-3 shrink-0">${initials(lead.name)}</div>
      <div class="flex-1 min-w-0">
        <div class="flex items-center gap-2">
          <span class="font-display font-bold text-on-surface truncate text-body-lg leading-tight">${escapeHtml(lead.name)}</span>
          ${lead.status !== "open" ? `<span class="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${statusBadgeClass(lead.status)}">${lead.status}</span>` : ""}
        </div>
        <div class="text-label-sm text-on-surface-variant truncate">${escapeHtml(lead.company_name || lead.phone || "")}</div>
        <div class="text-[12px] ${isOverdue ? "text-error font-semibold" : "text-on-surface-variant"} mt-0.5 flex items-center gap-1">
          ${isOverdue ? icon("warning", 'class="text-[14px]"') : ""}${followUp}
        </div>
      </div>
      <div class="text-right flex flex-col items-end gap-1.5 shrink-0 pl-2">
        ${lead.budget ? `<div class="font-display font-bold text-on-surface tracking-tight text-sm">${fmtMoney(lead.budget)}</div>` : ""}
        <div class="w-2.5 h-2.5 rounded-full ${tempDotClass(lead.temperature)}"></div>
      </div>
    </div>`;
}

function escapeHtml(str) {
  if (str === null || str === undefined) return "";
  return String(str).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

/* ----------------------------------------------------------------------------
   Empty state
   ---------------------------------------------------------------------------- */
function EmptyState({ iconName, title, subtitle, actionLabel, actionAttr }) {
  return `
    <div class="flex flex-col items-center justify-center text-center px-8 py-16">
      <div class="w-16 h-16 rounded-full bg-surface-container border border-outline-variant flex items-center justify-center mb-4">
        <span class="material-symbols-outlined text-3xl text-on-surface-variant">${iconName}</span>
      </div>
      <h3 class="font-display font-bold text-lg text-on-background mb-1">${title}</h3>
      <p class="text-sm text-on-surface-variant max-w-xs">${subtitle}</p>
      ${actionLabel ? `<button ${actionAttr} class="mt-5 px-6 py-3 rounded-full bg-primary text-on-primary font-display font-bold text-sm">${actionLabel}</button>` : ""}
    </div>`;
}

/* ----------------------------------------------------------------------------
   Toast notifications
   ---------------------------------------------------------------------------- */
function toast(message, type = "default") {
  const container = document.getElementById("toast-root");
  if (!container) return;
  const el = document.createElement("div");
  const accent = type === "success" ? "border-l-4 border-l-won" : type === "error" ? "border-l-4 border-l-error" : "border-l-4 border-l-primary";
  el.className = `bg-surface-container-high border border-outline-variant ${accent} rounded-lg px-4 py-3 shadow-lg text-sm font-medium text-on-background mb-2 animate-toast-in`;
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => {
    el.classList.add("animate-toast-out");
    setTimeout(() => el.remove(), 250);
  }, 2400);
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

window.UI = {
  icon, ICONS, tempDotClass, tempLabel, statusBadgeClass, initials,
  fmtMoney, fmtDate, fmtTime, relativeTime, escapeHtml,
  BottomNav, initBottomNav, LeadCard, EmptyState, toast, todayISO
};
