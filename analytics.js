/* ============================================================================
   REMEMBER — Analytics screen
   ============================================================================ */

const AnalyticsScreen = {
  state: { range: 7 },

  async render() {
    const app = document.getElementById("app");
    app.innerHTML = `<div class="flex items-center justify-center min-h-screen">${window.Loading()}</div>`;

    let analytics, trend;
    try {
      [analytics, trend] = await Promise.all([
        AnalyticsAPI.overview(),
        AnalyticsAPI.salesTrend(this.state.range)
      ]);
    } catch (err) {
      console.error(err);
      app.innerHTML = window.ErrorState();
      return;
    }

    const trendEntries = Object.entries(trend);
    const maxVal = Math.max(...trendEntries.map(([, v]) => v), 1);
    const dayLabel = (dateStr) => new Date(dateStr + "T00:00:00").toLocaleDateString(undefined, { weekday: "narrow" });

    const totalTemp = analytics.hot + analytics.warm + analytics.cold || 1;
    const totalPriority = analytics.highPriority + analytics.mediumPriority + analytics.lowPriority || 1;

    app.innerHTML = `
      <div class="min-h-screen flex flex-col pb-28 bg-background text-on-background">
        <header class="sticky top-0 z-10 bg-background/90 backdrop-blur-md px-margin-mobile py-4 border-b border-outline-variant">
          <h1 class="font-headline-md text-headline-md font-bold">Analytics</h1>
        </header>

        <main class="flex-1 px-margin-mobile py-6 space-y-stack-lg">
          <div class="flex p-1 bg-surface-container border border-outline-variant rounded-md">
            ${[7, 30].map(r => `
              <button data-range="${r}" class="flex-1 py-2 text-[14px] font-medium rounded-sm ${this.state.range === r ? "bg-surface-container-highest text-on-surface" : "text-on-surface-variant"} transition-colors">${r}D</button>
            `).join("")}
          </div>

          <div class="bg-surface-container border border-outline-variant rounded-md p-6">
            <h2 class="text-on-surface-variant text-[12px] uppercase tracking-wider mb-1 font-label-sm">Total Revenue</h2>
            <div class="flex items-end gap-3">
              <span class="font-display-lg-mobile text-primary text-4xl">${UI.fmtMoney(analytics.totalRevenue)}</span>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div class="bg-surface-container border border-outline-variant rounded-md p-4">
              <h3 class="text-on-surface-variant text-[12px] uppercase tracking-wider mb-1 font-label-sm">Win Rate</h3>
              <p class="font-headline-md text-2xl font-bold">${analytics.conversionRate}%</p>
            </div>
            <div class="bg-surface-container border border-outline-variant rounded-md p-4">
              <h3 class="text-on-surface-variant text-[12px] uppercase tracking-wider mb-1 font-label-sm">Total Profit</h3>
              <p class="font-headline-md text-2xl font-bold">${UI.fmtMoney(analytics.totalProfit)}</p>
            </div>
            <div class="bg-surface-container border border-outline-variant rounded-md p-4">
              <h3 class="text-on-surface-variant text-[12px] uppercase tracking-wider mb-1 font-label-sm">Follow-ups Today</h3>
              <p class="font-headline-md text-2xl font-bold">${analytics.followUpsToday}</p>
            </div>
            <div class="bg-surface-container border border-outline-variant rounded-md p-4">
              <h3 class="text-on-surface-variant text-[12px] uppercase tracking-wider mb-1 font-label-sm">Overdue</h3>
              <p class="font-headline-md text-2xl font-bold ${analytics.overdue > 0 ? "text-error" : ""}">${analytics.overdue}</p>
            </div>
          </div>

          <div class="space-y-stack-sm">
            <h2 class="font-headline-md text-headline-md font-bold">Sales Trend</h2>
            <div class="bg-surface-container border border-outline-variant rounded-md p-6">
              <div class="h-40 flex items-end justify-between gap-2">
                ${trendEntries.map(([date, val]) => `
                  <div class="w-full flex flex-col items-center gap-2">
                    <div class="w-full ${val > 0 ? "bg-primary" : "bg-surface-container-highest"} rounded-t-sm transition-all" style="height: ${Math.max(4, (val / maxVal) * 100)}%"></div>
                    <span class="text-[11px] text-on-surface-variant font-medium font-label-sm">${dayLabel(date)}</span>
                  </div>
                `).join("")}
              </div>
            </div>
          </div>

          <div class="space-y-stack-sm">
            <h2 class="font-headline-md text-headline-md font-bold">Pipeline Breakdown</h2>
            <div class="bg-surface-container border border-outline-variant rounded-md p-5 space-y-4">
              ${breakdownRow("Hot", analytics.hot, totalTemp, "bg-primary")}
              ${breakdownRow("Warm", analytics.warm, totalTemp, "bg-secondary")}
              ${breakdownRow("Cold", analytics.cold, totalTemp, "bg-outline")}
            </div>
            <div class="bg-surface-container border border-outline-variant rounded-md p-5 space-y-4">
              ${breakdownRow("High Priority", analytics.highPriority, totalPriority, "bg-primary")}
              ${breakdownRow("Medium Priority", analytics.mediumPriority, totalPriority, "bg-secondary")}
              ${breakdownRow("Low Priority", analytics.lowPriority, totalPriority, "bg-outline")}
            </div>
          </div>

          <div class="grid grid-cols-3 gap-3">
            <div class="bg-surface-container border border-outline-variant rounded-md p-4 text-center">
              <p class="font-headline-md text-xl font-bold text-on-surface">${analytics.totalLeads}</p>
              <p class="text-[11px] text-on-surface-variant font-label-sm uppercase mt-1">Total Leads</p>
            </div>
            <div class="bg-surface-container border border-outline-variant rounded-md p-4 text-center">
              <p class="font-headline-md text-xl font-bold text-won">${analytics.won}</p>
              <p class="text-[11px] text-on-surface-variant font-label-sm uppercase mt-1">Won</p>
            </div>
            <div class="bg-surface-container border border-outline-variant rounded-md p-4 text-center">
              <p class="font-headline-md text-xl font-bold text-lost">${analytics.lost}</p>
              <p class="text-[11px] text-on-surface-variant font-label-sm uppercase mt-1">Lost</p>
            </div>
          </div>
        </main>

        ${UI.BottomNav("analytics")}
      </div>
    `;

    UI.initBottomNav();
    app.querySelectorAll("[data-range]").forEach(btn => {
      btn.addEventListener("click", () => {
        this.state.range = Number(btn.dataset.range);
        this.render();
      });
    });
  }
};

function breakdownRow(label, value, total, colorClass) {
  const pct = Math.round((value / total) * 100);
  return `
    <div>
      <div class="flex justify-between text-sm mb-1.5">
        <span class="text-on-surface-variant">${label}</span>
        <span class="text-on-surface font-medium">${value}</span>
      </div>
      <div class="h-2 rounded-full bg-surface-container-high overflow-hidden">
        <div class="h-full ${colorClass} rounded-full transition-all" style="width: ${pct}%"></div>
      </div>
    </div>`;
}

window.AnalyticsScreen = AnalyticsScreen;
