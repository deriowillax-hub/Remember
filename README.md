# Remember — Sales Memory App

A fast, simple personal CRM: leads, follow-ups, sales, and thoughts in one place.
Built as a PWA on Supabase, styled in the **Abyssal Frost** design system, ready to wrap into a real Android app with Capacitor.

---

## 1. What's included

```
remember/
├── sql/schema.sql          ← run this in Supabase SQL editor (once)
└── public/                 ← the actual app (deploy this folder as-is)
    ├── index.html
    ├── manifest.json        PWA manifest (installable, themed icon)
    ├── sw.js                 service worker (offline app-shell cache)
    ├── css/styles.css
    ├── icons/                generated from your logo, all required sizes
    └── js/
        ├── theme-config.js   Tailwind tokens (Abyssal Frost, from your .md spec)
        ├── supabase-client.js
        ├── data.js           every Supabase query — leads, sales, thoughts, analytics
        ├── components.js     shared UI: bottom nav, lead cards, toasts, empty states
        ├── modals.js         Add Lead / Add Thought / Add Sale / Mark Won / Mark Lost
        ├── router.js         hash router + auth gate
        └── screens/          today, leads, lead_detail, thoughts, sales, analytics, settings, login
```

---

## 2. Set up Supabase (one-time)

1. Open your project at `https://supabase.com/dashboard/project/uhewxlxitlzrufxzhvpg`
2. Go to **SQL Editor** → paste the contents of `sql/schema.sql` → Run.
   This creates all 8 tables, RLS policies, the `handle_new_user` trigger (auto-creates
   a `users` + `app_settings` row the first time someone signs in), and three
   convenience views used by Today/Analytics.
3. Go to **Authentication → Providers → Google** → enable it, add your Google OAuth
   Client ID + Secret (from Google Cloud Console). Add your deployed URL (and
   `http://localhost:PORT` while testing) to **Redirect URLs**.

That's it — no other config needed. The anon key is already wired into
`public/js/supabase-client.js`.

---

## 3. Run it locally

```bash
cd remember/public
python3 -m http.server 8080
# open http://localhost:8080
```

Google sign-in needs that exact URL added to Supabase's redirect allow-list.

---

## 4. Deploy as a real PWA (fastest path to "usable on my phone today")

Drop the `public/` folder onto any static host — Vercel, Netlify, Cloudflare Pages,
GitHub Pages, or your own server. No build step required (Tailwind loads from CDN
for now — see note in step 6 about hardening this before shipping to the Play Store).

Once deployed, opening the URL on Android Chrome and tapping **"Add to Home Screen"**
gives a standalone, full-screen app icon using your logo — feels native already.

---

## 5. What's real vs. what's stubbed

| Feature | Status |
|---|---|
| Google Sign-In | **Real** — Supabase-hosted OAuth, not stubbed |
| Leads CRUD, filters, sort, search | **Real** — live Supabase queries |
| Lead details, history timeline, notes | **Real** |
| Mark Won/Lost, sales tracking, profit | **Real** — creates linked `sales` rows |
| Thoughts (pin/archive/search/delete) | **Real** |
| Analytics (breakdowns, trend chart) | **Real** — computed from live data |
| Settings (toggles, export, sign out) | **Real** — export downloads a JSON file |
| Local/push notifications | **Not implemented yet** — needs the Capacitor wrap below |
| Offline editing | Partial — app shell caches for fast loads; all data calls need network |

---

## 6. Wrapping into a real Android app (Capacitor)

This is the same path used for your Financial Freedom app. Push notifications and
local reminders genuinely require a native shell — there's no way around that for
real OS-level scheduling.

```bash
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap init "Remember" "com.wdtech.remember" --web-dir=public
npx cap add android
```

Then for reminders tied to `follow_up_date` / `follow_up_time`:

```bash
npm install @capacitor/local-notifications
npx cap sync
```

In `data.js`, after creating/updating a lead with a `follow_up_date`, schedule a
local notification:

```js
import { LocalNotifications } from '@capacitor/local-notifications';

await LocalNotifications.schedule({
  notifications: [{
    title: "Follow-up due",
    body: `Time to follow up with ${lead.name}`,
    id: hashLeadIdToInt(lead.id),
    schedule: { at: new Date(`${lead.follow_up_date}T${lead.follow_up_time || '09:00'}`) }
  }]
});
```

For push notifications (daily digest, overdue alerts sent server-side), add
`@capacitor/push-notifications` + a Supabase Edge Function on a cron schedule
that queries `v_followups_overdue` and `v_followups_today` and sends via FCM.

Build the signed APK/AAB the same way you did for Financial Freedom — `npx cap open android`
opens it directly in Android Studio for a release build.

---

## 7. Before shipping to the Play Store

- Replace the Tailwind CDN `<script>` tag with a compiled Tailwind build (CDN
  Tailwind shows a console warning and is slower — fine for testing, not for release).
- Pin the Supabase JS SDK version instead of `@2` (latest) for reproducible builds.
- Test the Google OAuth redirect flow inside the Capacitor WebView specifically —
  it sometimes needs `@capacitor/browser` instead of the default in-app webview
  redirect for Google's consent screen to behave.

---

## 8. Database schema reference

See `sql/schema.sql` for the full DDL. Tables: `users`, `leads`, `lead_interactions`,
`sales`, `thoughts`, `reminders`, `app_settings`, `activity_logs`. Every table has
row-level security scoped to `auth.uid()` — a user can only ever see their own data.
