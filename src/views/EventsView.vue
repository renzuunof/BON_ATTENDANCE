<script setup>
import { ref, onMounted } from "vue";
import { useRoute } from "vue-router";
import { supabase } from "../lib/supabase";

const route = useRoute();

/* ---------------- SIDEBAR NAV ---------------- */
const navItems = [
  { label: "Dashboard", path: "/dashboard", icon: "dashboard" },
  { label: "Chapters", path: "/chapters", icon: "chapters" },
  { label: "Members", path: "/members", icon: "members" },
  { label: "Attendance Dashboard", path: "/attendance-dashboard", icon: "chart" },
  { label: "Attendance Scanner", path: "/attendance-scanner", icon: "scanner" },
  { label: "Events", path: "/events", icon: "calendar" },
  { label: "Qr Code", path: "/qr-generator", icon: "qr" },
];

const icons = {
  dashboard: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 19V13M10 19V5M16 19V9M22 19V15" /></svg>`,
  chapters: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 5.5C4 4.7 4.7 4 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5v-13Z" /><path d="M20 5.5c0-.8-.7-1.5-1.5-1.5H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5v-13Z" /></svg>`,
  members: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="9" cy="8" r="3" /><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" /><circle cx="17" cy="9" r="2.4" /><path d="M21 20c0-2.6-1.8-4.8-4.2-5.6" /></svg>`,
  chart: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 19V13M10 19V5M16 19V9M22 19V15" /><path d="M3 21h19" stroke-linecap="round" /></svg>`,
  scanner: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 8V5a1 1 0 0 1 1-1h3M4 16v3a1 1 0 0 0 1 1h3M20 8V5a1 1 0 0 0-1-1h-3M20 16v3a1 1 0 0 1-1 1h-3" stroke-linecap="round" /><rect x="9" y="9" width="6" height="6" rx="1" /></svg>`,
  calendar: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 9.5h18M8 3v4M16 3v4" stroke-linecap="round" /></svg>`,
  qr: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="8" height="8" rx="1.5" /><rect x="13" y="3" width="8" height="8" rx="1.5" /><rect x="3" y="13" width="8" height="8" rx="1.5" /><rect x="13" y="13" width="3.5" height="3.5" fill="currentColor" stroke="none" /><rect x="17.5" y="13" width="3.5" height="3.5" fill="currentColor" stroke="none" /><rect x="13" y="17.5" width="3.5" height="3.5" fill="currentColor" stroke="none" /><rect x="17.5" y="17.5" width="3.5" height="3.5" fill="currentColor" stroke="none" /></svg>`,
  menu: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 6h16M4 12h16M4 18h16" stroke-linecap="round" /></svg>`,
  close: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 6l12 12M18 6L6 18" stroke-linecap="round" /></svg>`,
};

const isActive = (path) => route.path === path || route.path.startsWith(path + "/");

/* ---------------- MOBILE DRAWER ---------------- */
const mobileMenuOpen = ref(false);
const toggleMobileMenu = () => {
  mobileMenuOpen.value = !mobileMenuOpen.value;
};
const closeMobileMenu = () => {
  mobileMenuOpen.value = false;
};

/* ---------------- EVENTS LOGIC ---------------- */
const events = ref([]);
const eventsLoading = ref(true);
const title = ref("");
const eventDate = ref("");
const loading = ref(false);

const fetchEvents = async () => {
  eventsLoading.value = true;
  const { data, error } = await supabase
    .from("events")
    .select("*")
    .order("event_date", { ascending: true });
  eventsLoading.value = false;
  if (error) {
    console.error(error.message);
    return;
  }
  events.value = data || [];
};

const addEvent = async () => {
  if (!title.value || !eventDate.value) {
    alert("Title and date are required");
    return;
  }
  loading.value = true;
  const { error } = await supabase
    .from("events")
    .insert([{ title: title.value, event_date: eventDate.value }]);
  loading.value = false;
  if (error) {
    alert(error.message);
    return;
  }
  title.value = "";
  eventDate.value = "";
  fetchEvents();
};

const deleteEvent = async (id) => {
  const ok = confirm("Delete this event?");
  if (!ok) return;
  const { error } = await supabase.from("events").delete().eq("id", id);
  if (error) {
    alert(error.message);
    return;
  }
  fetchEvents();
};

onMounted(() => {
  fetchEvents();
});
</script>

<template>
  <div class="layout">
    <!-- MOBILE TOP BAR -->
    <header class="mobile-topbar">
      <button class="hamburger-btn" @click="toggleMobileMenu" aria-label="Toggle menu">
        <span v-html="icons[mobileMenuOpen ? 'close' : 'menu']"></span>
      </button>
      <span class="mobile-topbar__title">Boys of North</span>
    </header>

    <!-- BACKDROP -->
    <div v-if="mobileMenuOpen" class="sidebar-overlay" @click="closeMobileMenu"></div>

    <!-- SIDEBAR -->
    <aside class="sidebar" :class="{ 'sidebar--open': mobileMenuOpen }">
      <div class="brand">
        <img
          src="https://scontent-mnl1-2.xx.fbcdn.net/v/t39.30808-6/488049288_122176773224107767_5088968417746973305_n.jpg?stp=dst-jpg_tt6&cstp=mx960x960&ctp=s960x960&_nc_cat=105&ccb=1-7&_nc_sid=6ee11a&_nc_eui2=AeFJFHECS9KzuQzrfPZvMD2MbjgpIpvYA8VuOCkim9gDxSrJy6lmD_AK19oucMP7FSs5NJC97up_hvnLsJ1Pxtyx&_nc_ohc=krY86WdVXwoQ7kNvwFUgmDb&_nc_oc=AdrifV5hFY52xCno2Ft3Gm2AHKFM9rfcNhMH9AH0AnOKPWABQ5pBSpBW_PO4mklcplw&_nc_zt=23&_nc_ht=scontent-mnl1-2.xx&_nc_gid=_zzMhnYD-d9tXZAWELUiQA&_nc_ss=7b2a8&oh=00_Af-DPw1YNpvKMJUaQgvm69Tyn-APqDBujWiGdAtNBc-J8A&oe=6A3AB873"
          alt="Boys of North"
          class="brand__logo"
        />
        <div class="brand__text">
          <span class="brand__name">Boys of North</span>
          <span class="brand__tag">Control the Speed, Influence the Street</span>
        </div>
      </div>

      <nav class="nav">
        <router-link
          v-for="item in navItems"
          :key="item.path"
          :to="item.path"
          class="nav__item"
          :class="{ 'nav__item--active': isActive(item.path) }"
          @click="closeMobileMenu"
        >
          <span class="nav__icon" v-html="icons[item.icon]"></span>
          <span>{{ item.label }}</span>
        </router-link>
      </nav>

      <div class="sidebar__footer">
        <span class="status-dot"></span>
        <span>System online</span>
      </div>
    </aside>

    <!-- MAIN -->
    <main class="main">
      <header class="page-header">
        <span class="eyebrow">Admin Dashboard</span>
        <h1>Event Management</h1>
        <p class="sub">Create, review, and manage events across the network.</p>
      </header>

      <!-- STATS -->
      <section class="stats">
        <div class="stat-card">
          <div class="stat-card__icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">
              <rect x="3" y="5" width="18" height="16" rx="2" />
              <path d="M3 9.5h18M8 3v4M16 3v4" stroke-linecap="round" />
            </svg>
          </div>
          <div class="stat-card__body">
            <span class="stat-card__label">Total Events</span>
            <span class="stat-card__value">{{ events.length }}</span>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-card__icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">
              <path d="M13 2 3 14h7l-1 8 10-12h-7l1-8Z" />
            </svg>
          </div>
          <div class="stat-card__body">
            <span class="stat-card__label">System Status</span>
            <span class="stat-card__value stat-card__value--online">Online</span>
          </div>
        </div>
      </section>

      <!-- CREATE EVENT -->
      <section class="panel">
        <div class="panel__header">
          <div>
            <h2>Create Event</h2>
            <p class="panel__hint">Add a new event for chapters to attend.</p>
          </div>
        </div>

        <div class="panel__body form-row">
          <input v-model="title" type="text" placeholder="Event title" />
          <input v-model="eventDate" type="date" />
          <button class="btn btn--primary" @click="addEvent" :disabled="loading">
            <span v-if="!loading">Create Event</span>
            <span v-else>Creating…</span>
          </button>
        </div>
      </section>

      <!-- TABLE / CARD LIST -->
      <section class="panel">
        <div class="panel__header">
          <h2>Event List</h2>
          <span class="panel__count">{{ events.length }} total</span>
        </div>

        <div class="panel__body panel__body--flush">
          <!-- Desktop table -->
          <table v-if="!eventsLoading && events.length" class="events-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Date</th>
                <th class="th-action">Action</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="e in events" :key="e.id">
                <td>{{ e.title }}</td>
                <td>{{ e.event_date }}</td>
                <td class="td-action">
                  <button class="btn btn--ghost-danger" @click="deleteEvent(e.id)">Delete</button>
                </td>
              </tr>
            </tbody>
          </table>

          <!-- Mobile card list -->
          <ul v-if="!eventsLoading && events.length" class="events-cards">
            <li v-for="e in events" :key="e.id" class="event-card">
              <div class="event-card__info">
                <span class="event-card__title">{{ e.title }}</span>
                <span class="event-card__date">{{ e.event_date }}</span>
              </div>
              <button class="btn btn--ghost-danger" @click="deleteEvent(e.id)">Delete</button>
            </li>
          </ul>

          <div v-else-if="eventsLoading" class="state">
            <span>Loading events…</span>
          </div>

          <div v-else class="state state--empty">
            <p>No events yet</p>
            <span>Create your first event above to get started.</span>
          </div>
        </div>
      </section>
    </main>
  </div>
</template>

<style scoped>
@import url("https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Inter:wght@400;500;600;700&display=swap");

.layout {
  --bg-void: #0a0908;
  --bg-panel: #131211;
  --bg-elevated: #1b1917;
  --border-hair: rgba(255, 255, 255, 0.07);
  --border-strong: rgba(255, 255, 255, 0.14);
  --red: #9c2030;
  --red-bright: #c22a3d;
  --red-dim: rgba(156, 32, 48, 0.16);
  --text-primary: #f3efe9;
  --text-secondary: #a39e96;
  --text-muted: #6f6a63;

  display: flex;
  min-height: 100vh;
  min-height: 100dvh;
  background: var(--bg-void);
  color: var(--text-primary);
  font-family: "Inter", system-ui, sans-serif;
}

/* ── MOBILE TOP BAR (hidden on desktop) ── */
.mobile-topbar {
  display: none;
}

.hamburger-btn {
  background: none;
  border: none;
  color: var(--text-primary);
  width: 26px;
  height: 26px;
  padding: 8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.hamburger-btn span {
  display: flex;
  width: 100%;
  height: 100%;
}

.hamburger-btn svg {
  width: 100%;
  height: 100%;
}

.mobile-topbar__title {
  font-family: "Fraunces", serif;
  font-weight: 700;
  font-size: 15px;
  color: var(--text-primary);
}

/* ── BACKDROP (hidden on desktop) ── */
.sidebar-overlay {
  display: none;
}

/* ── SIDEBAR ── */
.sidebar {
  width: 240px;
  flex-shrink: 0;
  background: var(--bg-panel);
  padding: 28px 20px;
  border-right: 1px solid var(--border-hair);
  display: flex;
  flex-direction: column;
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  padding-bottom: 24px;
  margin-bottom: 20px;
  border-bottom: 1px solid var(--border-hair);
}

.brand__logo {
  width: 38px;
  height: 38px;
  flex-shrink: 0;
  object-fit: cover;
  border-radius: 8px;
  border: 1px solid var(--border-strong);
}

.brand__text {
  display: flex;
  flex-direction: column;
  line-height: 1.25;
}

.brand__name {
  font-family: "Fraunces", serif;
  font-weight: 600;
  font-size: 14.5px;
  letter-spacing: 0.3px;
  color: var(--text-primary);
}

.brand__tag {
  font-size: 11px;
  color: var(--text-muted);
  letter-spacing: 0.4px;
}

.nav {
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex: 1;
  overflow-y: auto;
}

.nav__item {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 10px 12px;
  border-radius: 7px;
  color: var(--text-secondary);
  font-size: 13.5px;
  font-weight: 500;
  text-decoration: none;
  border-left: 2px solid transparent;
  transition:
    background 0.15s ease,
    color 0.15s ease;
}

.nav__icon {
  display: flex;
  width: 17px;
  height: 17px;
  flex-shrink: 0;
}

.nav__icon svg {
  width: 100%;
  height: 100%;
}

.nav__item:hover {
  background: var(--bg-elevated);
  color: var(--text-primary);
}

.nav__item--active {
  background: var(--red-dim);
  color: var(--text-primary);
  border-left-color: var(--red-bright);
}

.sidebar__footer {
  display: flex;
  align-items: center;
  gap: 8px;
  padding-top: 16px;
  border-top: 1px solid var(--border-hair);
  font-size: 12px;
  color: var(--text-muted);
}

.status-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #4ad17a;
  box-shadow: 0 0 0 3px rgba(74, 209, 122, 0.15);
}

/* ── MAIN ── */
.main {
  flex: 1;
  min-width: 0;
  padding: 36px 40px;
  max-width: 1040px;
}

.page-header {
  margin-bottom: 28px;
}

.eyebrow {
  display: block;
  font-size: 11.5px;
  font-weight: 600;
  letter-spacing: 1.2px;
  text-transform: uppercase;
  color: var(--red-bright);
  margin-bottom: 6px;
}

.page-header h1 {
  margin: 0;
  font-family: "Fraunces", serif;
  font-weight: 600;
  font-size: 28px;
  letter-spacing: 0.2px;
}

.sub {
  margin: 6px 0 0;
  color: var(--text-secondary);
  font-size: 14px;
}

/* ── STATS ── */
.stats {
  display: flex;
  gap: 14px;
  margin-bottom: 24px;
}

.stat-card {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 14px;
  background: var(--bg-panel);
  border: 1px solid var(--border-hair);
  border-radius: 10px;
  padding: 18px 20px;
}

.stat-card__icon {
  width: 38px;
  height: 38px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  background: var(--red-dim);
  color: var(--red-bright);
}

.stat-card__icon svg {
  width: 18px;
  height: 18px;
}

.stat-card__body {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.stat-card__label {
  font-size: 11.5px;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.6px;
}

.stat-card__value {
  font-family: "Fraunces", serif;
  font-size: 21px;
  font-weight: 600;
}

.stat-card__value--online {
  color: #4ad17a;
  font-size: 15px;
  letter-spacing: 0.3px;
}

/* ── PANELS ── */
.panel {
  background: var(--bg-panel);
  border: 1px solid var(--border-hair);
  border-radius: 10px;
  margin-bottom: 20px;
  overflow: hidden;
}

.panel__header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  padding: 18px 22px;
  border-bottom: 1px solid var(--border-hair);
}

.panel__header h2 {
  margin: 0;
  font-family: "Fraunces", serif;
  font-weight: 600;
  font-size: 16px;
}

.panel__hint {
  margin: 3px 0 0;
  font-size: 12.5px;
  color: var(--text-muted);
}

.panel__count {
  font-size: 12px;
  color: var(--text-muted);
}

.panel__body {
  padding: 20px 22px;
}

.panel__body--flush {
  padding: 0;
}

/* ── FORM ── */
.form-row {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.form-row input {
  flex: 1;
  min-width: 140px;
}

input {
  padding: 11px 14px;
  background: var(--bg-void);
  border: 1px solid var(--border-strong);
  color: var(--text-primary);
  border-radius: 7px;
  font-size: 13.5px;
  font-family: inherit;
}

input[type="date"] {
  flex: 0 0 170px;
  color-scheme: dark;
}

input::placeholder {
  color: var(--text-muted);
}

input:focus {
  border-color: var(--red);
  outline: none;
  box-shadow: 0 0 0 3px var(--red-dim);
}

/* ── BUTTONS ── */
.btn {
  padding: 11px 18px;
  border: none;
  border-radius: 7px;
  cursor: pointer;
  font-size: 13.5px;
  font-weight: 600;
  font-family: inherit;
  white-space: nowrap;
  transition:
    background 0.15s ease,
    opacity 0.15s ease;
}

.btn--primary {
  background: var(--red);
  color: #fff;
}

.btn--primary:hover:not(:disabled) {
  background: var(--red-bright);
}

.btn--primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn--ghost-danger {
  background: transparent;
  border: 1px solid var(--border-strong);
  color: var(--text-secondary);
  padding: 7px 12px;
  font-size: 12.5px;
}

.btn--ghost-danger:hover {
  border-color: var(--red);
  color: var(--red-bright);
  background: var(--red-dim);
}

/* ── DESKTOP TABLE ── */
.events-table {
  width: 100%;
  border-collapse: collapse;
}

th {
  text-align: left;
  font-size: 11.5px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.6px;
  color: var(--text-muted);
  border-bottom: 1px solid var(--border-hair);
  padding: 12px 22px;
}

.th-action {
  text-align: right;
}

td {
  padding: 14px 22px;
  border-bottom: 1px solid var(--border-hair);
  font-size: 13.5px;
  color: var(--text-primary);
}

.td-action {
  text-align: right;
}

.events-table tbody tr:last-child td {
  border-bottom: none;
}

.events-table tbody tr:hover {
  background: var(--bg-elevated);
}

/* ── MOBILE CARD LIST (hidden on desktop) ── */
.events-cards {
  display: none;
  list-style: none;
  margin: 0;
  padding: 0;
}

.event-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 16px;
  border-bottom: 1px solid var(--border-hair);
}

.event-card:last-child {
  border-bottom: none;
}

.event-card__info {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.event-card__title {
  font-size: 13.5px;
  font-weight: 600;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.event-card__date {
  font-size: 12px;
  color: var(--text-muted);
}

/* ── EMPTY / LOADING STATES ── */
.state {
  padding: 36px 22px;
  text-align: center;
  color: var(--text-muted);
  font-size: 13px;
}

.state--empty p {
  margin: 0 0 4px;
  color: var(--text-secondary);
  font-weight: 600;
  font-size: 14px;
}

/* ================= RESPONSIVE ================= */
@media (max-width: 900px) {
  .layout {
    flex-direction: column;
  }

  /* Show the mobile top bar */
  .mobile-topbar {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 14px 16px;
    background: var(--bg-panel);
    border-bottom: 1px solid var(--border-hair);
    position: sticky;
    top: 0;
    z-index: 30;
  }

  /* Show the backdrop */
  .sidebar-overlay {
    display: block;
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.55);
    z-index: 39;
  }

  /* Sidebar becomes a slide-in drawer */
  .sidebar {
    position: fixed;
    top: 0;
    left: 0;
    height: 100%;
    height: 100dvh;
    transform: translateX(-100%);
    transition: transform 0.25s ease;
    z-index: 40;
  }

  .sidebar--open {
    transform: translateX(0);
  }

  .main {
    padding: 20px 16px;
    max-width: 100%;
  }

  .page-header h1 {
    font-size: 22px;
  }

  /* Stack stats vertically */
  .stats {
    flex-direction: column;
  }

  /* Stack the form vertically */
  .form-row {
    flex-direction: column;
  }

  .form-row input,
  input[type="date"] {
    flex: none;
    width: 100%;
  }

  .btn--primary {
    width: 100%;
  }

  /* Hide desktop table, show mobile cards */
  .events-table {
    display: none;
  }

  .events-cards {
    display: block;
  }
}

@media (max-width: 480px) {
  .page-header h1 {
    font-size: 19px;
  }

  .stat-card {
    padding: 14px 16px;
  }
}
</style>
