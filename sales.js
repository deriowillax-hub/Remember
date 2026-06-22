/* ============================================================================
   REMEMBER — Sales screen
   ============================================================================ */

const SalesScreen = {
  async render() {
    const app = document.getElementById("app");
    app.innerHTML = `<div class="flex items-center justify-center min-h-screen">${window.Loading()}</div>`;

    let sales, summary, analytics;
    try {
      [sales, summary, analytics] = await Promise.all([
        SalesAPI.list(),
        SalesAPI.summary(),
        AnalyticsAPI.overview()
      ]);
    } catch (err) {
      console.error(err);
      app.innerHTML = window.ErrorState();
      return;
    }

    app.innerHTML = `
      <div class="min-h-screen flex flex-col pb-28 bg-background text-on-background">
        <header class="sticky top-0 z-10 bg-background/90 backdrop-blur-md px-margin-mobile py-4 border-b border-outline-variant">
          <h1 class="font-headline-md text-headline-md font-bold">Sales</h1>
        </header>

        <main class="flex-1 px-margin-mobile py-6 space-y-stack-lg">
          <div class="bg-surface-container border border-outline-variant rounded-lg p-6">
            <h2 class="text-on-surface-variant text-[12px] uppercase tracking-wider mb-1 font-label-sm">Total Revenue</h2>
            <div class="flex items-end gap-3">
              <span class="font-display-lg-mobile text-primary text-4xl font-bold">${UI.fmtMoney(summary.total_revenue)}</span>
            </div>
            <p class="text-on-surface-variant text-sm mt-2">${summary.total_sales} sale${summary.total_sales !== 1 ? "s" : ""} · ${UI.fmtMoney(summary.total_profit)} profit</p>
          </div>

          <div class="grid grid-cols-3 gap-3">
            <div class="bg-surface-container border border-outline-variant rounded-lg p-4">
              <h3 class="text-on-surface-variant text-[11px] uppercase tracking-wider mb-1 font-label-sm">Avg Sale</h3>
              <p class="font-headline-md text-lg font-bold">${UI.fmtMoney(summary.avg_sale_value)}</p>
            </div>
            <div class="bg-surface-container border border-outline-variant rounded-lg p-4">
              <h3 class="text-on-surface-variant text-[11px] uppercase tracking-wider mb-1 font-label-sm">Won</h3>
              <p class="font-headline-md text-lg font-bold text-won">${analytics.won}</p>
            </div>
            <div class="bg-surface-container border border-outline-variant rounded-lg p-4">
              <h3 class="text-on-surface-variant text-[11px] uppercase tracking-wider mb-1 font-label-sm">Conversion</h3>
              <p class="font-headline-md text-lg font-bold">${analytics.conversionRate}%</p>
            </div>
          </div>

          <div class="space-y-stack-sm">
            <h2 class="font-headline-md text-headline-md font-bold">All Sales</h2>
            ${sales.length === 0
              ? UI.EmptyState({ iconName: "payments", title: "No sales yet", subtitle: "Closed deals will show up here with revenue and profit tracking.", actionLabel: "Log Sale", actionAttr: 'data-action="open-add-sale"' })
              : `<div class="space-y-2">${sales.map(saleRow).join("")}</div>`
            }
          </div>
        </main>

        ${UI.BottomNav("analytics")}
      </div>
    `;

    UI.initBottomNav();
    app.querySelector('[data-action="open-add-sale"]')?.addEventListener("click", () => Modals.openAddSale());
  }
};

function saleRow(s) {
  const label = s.leads?.name || "Unlinked sale";
  return `
    <div class="bg-surface-container border border-outline-variant rounded-lg p-4 flex justify-between items-center">
      <div class="flex items-center gap-3 min-w-0">
        <div class="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-headline-md font-bold shrink-0">${UI.initials(label)}</div>
        <div class="min-w-0">
          <p class="font-bold text-on-surface font-body-md truncate">${UI.escapeHtml(label)}</p>
          <p class="text-[12px] text-on-surface-variant font-label-sm">${UI.fmtDate(s.closed_date)}</p>
        </div>
      </div>
      <div class="text-right shrink-0 pl-2">
        <p class="font-headline-md text-primary font-bold">${UI.fmtMoney(s.amount)}</p>
        ${s.profit ? `<p class="text-[12px] text-won font-label-sm">+${UI.fmtMoney(s.profit)} profit</p>` : ""}
      </div>
    </div>`;
}

window.SalesScreen = SalesScreen;
