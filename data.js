/* ============================================================================
   REMEMBER — Data layer
   All Supabase reads/writes live here so screens stay thin.
   ============================================================================ */

const db = window.supabaseClient;

function currentUserId() {
  return window.AppState.session?.user?.id || null;
}

function todayISO() {
  const d = new Date();
  return d.toISOString().slice(0, 10);
}

/* ----------------------------------------------------------------------------
   LEADS
   ---------------------------------------------------------------------------- */
const LeadsAPI = {
  async list({ status, temperature, archived = false, sort = "follow_up_soonest", search } = {}) {
    let q = db.from("leads").select("*").eq("user_id", currentUserId()).eq("archived", archived);

    if (status) q = q.eq("status", status);
    if (temperature) q = q.eq("temperature", temperature);
    if (search) q = q.or(`name.ilike.%${search}%,company_name.ilike.%${search}%,phone.ilike.%${search}%`);

    switch (sort) {
      case "newest": q = q.order("created_at", { ascending: false }); break;
      case "oldest": q = q.order("created_at", { ascending: true }); break;
      case "follow_up_soonest": q = q.order("follow_up_date", { ascending: true, nullsFirst: false }); break;
      case "priority": q = q.order("priority", { ascending: true }); break;
      case "temperature": q = q.order("temperature", { ascending: true }); break;
      case "status": q = q.order("status", { ascending: true }); break;
      default: q = q.order("created_at", { ascending: false });
    }

    const { data, error } = await q;
    if (error) throw error;
    return data;
  },

  async get(id) {
    const { data, error } = await db.from("leads").select("*").eq("id", id).single();
    if (error) throw error;
    return data;
  },

  async create(lead) {
    const payload = { ...lead, user_id: currentUserId() };
    const { data, error } = await db.from("leads").insert(payload).select().single();
    if (error) throw error;
    await ActivityAPI.log("create", "lead", data.id, { name: data.name });
    return data;
  },

  async update(id, patch) {
    const { data, error } = await db.from("leads").update(patch).eq("id", id).select().single();
    if (error) throw error;
    return data;
  },

  async markFollowedUp(id) {
    return this.update(id, { last_contacted_at: new Date().toISOString() });
  },

  async reschedule(id, date, time) {
    return this.update(id, { follow_up_date: date, follow_up_time: time });
  },

  async setTemperature(id, temperature) {
    return this.update(id, { temperature });
  },

  async setPriority(id, priority) {
    return this.update(id, { priority });
  },

  async markWon(id, { amount, profit, note }) {
    const lead = await this.update(id, { status: "won", last_contacted_at: new Date().toISOString() });
    await SalesAPI.create({ lead_id: id, amount, profit, note, closed_date: todayISO() });
    return lead;
  },

  async markLost(id, reason) {
    let notesPatch = {};
    if (reason) {
      const lead = await this.get(id);
      notesPatch.notes = appendNote(reason, lead.notes);
    }
    return this.update(id, { status: "lost", next_action: null, ...notesPatch });
  },

  async archive(id) {
    return this.update(id, { archived: true });
  },

  async unarchive(id) {
    return this.update(id, { archived: false });
  },

  async followUpsToday() {
    const { data, error } = await db
      .from("leads")
      .select("*")
      .eq("user_id", currentUserId())
      .eq("archived", false)
      .eq("status", "open")
      .eq("follow_up_date", todayISO())
      .order("follow_up_time", { ascending: true, nullsFirst: false });
    if (error) throw error;
    return data;
  },

  async overdue() {
    const { data, error } = await db
      .from("leads")
      .select("*")
      .eq("user_id", currentUserId())
      .eq("archived", false)
      .eq("status", "open")
      .lt("follow_up_date", todayISO())
      .order("follow_up_date", { ascending: true });
    if (error) throw error;
    return data;
  },

  async recentlyAdded(limit = 5) {
    const { data, error } = await db
      .from("leads")
      .select("*")
      .eq("user_id", currentUserId())
      .order("created_at", { ascending: false })
      .limit(limit);
    if (error) throw error;
    return data;
  }
};

function appendNote(newNote, existing) {
  return existing ? `${existing}\n\n${newNote}` : newNote;
}

/* ----------------------------------------------------------------------------
   LEAD INTERACTIONS
   ---------------------------------------------------------------------------- */
const InteractionsAPI = {
  async listForLead(leadId) {
    const { data, error } = await db
      .from("lead_interactions")
      .select("*")
      .eq("lead_id", leadId)
      .order("interaction_date", { ascending: false });
    if (error) throw error;
    return data;
  },

  async add(leadId, { interaction_type, summary }) {
    const payload = {
      user_id: currentUserId(),
      lead_id: leadId,
      interaction_type,
      summary,
      interaction_date: new Date().toISOString()
    };
    const { data, error } = await db.from("lead_interactions").insert(payload).select().single();
    if (error) throw error;
    return data;
  }
};

/* ----------------------------------------------------------------------------
   SALES
   ---------------------------------------------------------------------------- */
const SalesAPI = {
  async create({ lead_id, amount, profit, note, closed_date }) {
    const payload = {
      user_id: currentUserId(),
      lead_id: lead_id || null,
      amount: Number(amount) || 0,
      profit: Number(profit) || 0,
      note: note || null,
      closed_date: closed_date || todayISO(),
      status: "completed"
    };
    const { data, error } = await db.from("sales").insert(payload).select().single();
    if (error) throw error;
    return data;
  },

  async list({ from, to, leadId } = {}) {
    let q = db.from("sales").select("*, leads(name, company_name)").eq("user_id", currentUserId());
    if (from) q = q.gte("closed_date", from);
    if (to) q = q.lte("closed_date", to);
    if (leadId) q = q.eq("lead_id", leadId);
    q = q.order("closed_date", { ascending: false });
    const { data, error } = await q;
    if (error) throw error;
    return data;
  },

  async closedToday() {
    return this.list({ from: todayISO(), to: todayISO() });
  },

  async summary() {
    const { data, error } = await db
      .from("v_sales_summary")
      .select("*")
      .eq("user_id", currentUserId())
      .maybeSingle();
    if (error) throw error;
    return data || { total_sales: 0, total_revenue: 0, total_profit: 0, avg_sale_value: 0 };
  },

  async weekTotal() {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const { data, error } = await db
      .from("sales")
      .select("amount")
      .eq("user_id", currentUserId())
      .gte("closed_date", weekAgo.toISOString().slice(0, 10));
    if (error) throw error;
    return data.reduce((sum, s) => sum + Number(s.amount), 0);
  }
};

/* ----------------------------------------------------------------------------
   THOUGHTS
   ---------------------------------------------------------------------------- */
const ThoughtsAPI = {
  async list({ archived = false, search, tag } = {}) {
    let q = db.from("thoughts").select("*").eq("user_id", currentUserId()).eq("archived", archived);
    if (search) q = q.or(`title.ilike.%${search}%,body.ilike.%${search}%`);
    if (tag) q = q.contains("tags", [tag]);
    q = q.order("pinned", { ascending: false }).order("created_at", { ascending: false });
    const { data, error } = await q;
    if (error) throw error;
    return data;
  },

  async get(id) {
    const { data, error } = await db.from("thoughts").select("*").eq("id", id).single();
    if (error) throw error;
    return data;
  },

  async create({ title, body, tags = [] }) {
    const payload = { user_id: currentUserId(), title, body, tags };
    const { data, error } = await db.from("thoughts").insert(payload).select().single();
    if (error) throw error;
    return data;
  },

  async update(id, patch) {
    const { data, error } = await db.from("thoughts").update(patch).eq("id", id).select().single();
    if (error) throw error;
    return data;
  },

  async togglePin(id, pinned) {
    return this.update(id, { pinned });
  },

  async archive(id) {
    return this.update(id, { archived: true });
  },

  async delete(id) {
    const { error } = await db.from("thoughts").delete().eq("id", id);
    if (error) throw error;
  }
};

/* ----------------------------------------------------------------------------
   ANALYTICS
   ---------------------------------------------------------------------------- */
const AnalyticsAPI = {
  async overview() {
    const uid = currentUserId();
    const [leadsRes, salesSummary, conversion] = await Promise.all([
      db.from("leads").select("temperature, priority, status, archived, created_at, follow_up_date, last_contacted_at").eq("user_id", uid),
      SalesAPI.summary(),
      db.from("v_conversion_summary").select("*").eq("user_id", uid).maybeSingle()
    ]);

    if (leadsRes.error) throw leadsRes.error;
    const leads = leadsRes.data || [];

    const today = todayISO();
    const weekAgoDate = new Date();
    weekAgoDate.setDate(weekAgoDate.getDate() - 7);
    const weekAgo = weekAgoDate.toISOString().slice(0, 10);

    const activeLeads = leads.filter(l => !l.archived);

    return {
      totalLeads: activeLeads.length,
      leadsToday: leads.filter(l => l.created_at.slice(0, 10) === today).length,
      leadsThisWeek: leads.filter(l => l.created_at.slice(0, 10) >= weekAgo).length,
      followUpsToday: activeLeads.filter(l => l.status === "open" && l.follow_up_date === today).length,
      overdue: activeLeads.filter(l => l.status === "open" && l.follow_up_date && l.follow_up_date < today).length,
      won: activeLeads.filter(l => l.status === "won").length,
      lost: activeLeads.filter(l => l.status === "lost").length,
      hot: activeLeads.filter(l => l.temperature === "hot").length,
      warm: activeLeads.filter(l => l.temperature === "warm").length,
      cold: activeLeads.filter(l => l.temperature === "cold").length,
      highPriority: activeLeads.filter(l => l.priority === "high").length,
      mediumPriority: activeLeads.filter(l => l.priority === "medium").length,
      lowPriority: activeLeads.filter(l => l.priority === "low").length,
      totalSales: salesSummary.total_sales,
      totalRevenue: Number(salesSummary.total_revenue),
      totalProfit: Number(salesSummary.total_profit),
      avgSaleValue: Number(salesSummary.avg_sale_value),
      conversionRate: conversion.data?.conversion_rate || 0
    };
  },

  async salesTrend(days = 7) {
    const start = new Date();
    start.setDate(start.getDate() - (days - 1));
    const startISO = start.toISOString().slice(0, 10);

    const { data, error } = await db
      .from("sales")
      .select("amount, closed_date")
      .eq("user_id", currentUserId())
      .gte("closed_date", startISO)
      .order("closed_date", { ascending: true });
    if (error) throw error;

    const byDay = {};
    for (let i = 0; i < days; i++) {
      const d = new Date(start);
      d.setDate(d.getDate() + i);
      byDay[d.toISOString().slice(0, 10)] = 0;
    }
    data.forEach(s => {
      byDay[s.closed_date] = (byDay[s.closed_date] || 0) + Number(s.amount);
    });
    return byDay;
  }
};

/* ----------------------------------------------------------------------------
   SETTINGS
   ---------------------------------------------------------------------------- */
const SettingsAPI = {
  async get() {
    const { data, error } = await db.from("app_settings").select("*").eq("user_id", currentUserId()).maybeSingle();
    if (error) throw error;
    return data;
  },

  async update(patch) {
    const { data, error } = await db
      .from("app_settings")
      .update(patch)
      .eq("user_id", currentUserId())
      .select()
      .single();
    if (error) throw error;
    return data;
  }
};

/* ----------------------------------------------------------------------------
   ACTIVITY LOG
   ---------------------------------------------------------------------------- */
const ActivityAPI = {
  async log(action_type, entity_type, entity_id, details = {}) {
    try {
      await db.from("activity_logs").insert({
        user_id: currentUserId(),
        action_type,
        entity_type,
        entity_id,
        details
      });
    } catch (e) {
      // Activity logging is best-effort; never block the UI on it.
      console.warn("activity log failed", e);
    }
  }
};

window.LeadsAPI = LeadsAPI;
window.InteractionsAPI = InteractionsAPI;
window.SalesAPI = SalesAPI;
window.ThoughtsAPI = ThoughtsAPI;
window.AnalyticsAPI = AnalyticsAPI;
window.SettingsAPI = SettingsAPI;
window.ActivityAPI = ActivityAPI;
