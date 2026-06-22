<script setup>
import { ref, computed, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { supabase } from "../lib/supabase";

const route = useRoute();
const router = useRouter();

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
  logout: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3" stroke-linecap="round" /><path d="M10 16l-4-4 4-4" stroke-linecap="round" stroke-linejoin="round" /><path d="M14 12H3" stroke-linecap="round" /></svg>`,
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

/* ---------------- LOGOUT ---------------- */
const showLogoutConfirm = ref(false);
const loggingOut = ref(false);

const requestLogout = () => {
  closeMobileMenu();
  showLogoutConfirm.value = true;
};

const cancelLogout = () => {
  showLogoutConfirm.value = false;
};

const confirmLogout = async () => {
  loggingOut.value = true;
  await supabase.auth.signOut();

  try {
    localStorage.clear();
    sessionStorage.clear();
  } catch (e) {
    console.error("Storage clear error:", e);
  }

  loggingOut.value = false;
  showLogoutConfirm.value = false;

  router.push("/");
};

/* ---------------- EXISTING DASHBOARD LOGIC (unchanged) ---------------- */
const events = ref([]);
const selectedEvent = ref(""); // "" = overall view

const chapterStats = ref([]);
const eventTrendStats = ref([]);
const pieStats = ref([]);
const totalAttendance = ref(0);
const loadingAnalytics = ref(false);

const palette = [
  "#c22a3d",
  "#7a1620",
  "#e0495c",
  "#9c2030",
  "#4a4540",
  "#b8253a",
  "#6f1c28",
  "#d9707e",
];

const isOverall = computed(() => selectedEvent.value === "");

const selectedEventTitle = computed(() => {
  const match = events.value.find((e) => e.id === selectedEvent.value);
  return match ? match.title : "";
});

const fetchEvents = async () => {
  const { data, error } = await supabase.from("events").select("id, title");
  if (error) return;
  events.value = data || [];
};

const buildChapterStats = (records) => {
  const chapterMap = {};
  records.forEach((r) => {
    const name = r.members?.chapters?.name || "Unknown";
    chapterMap[name] = (chapterMap[name] || 0) + 1;
  });
  const stats = Object.entries(chapterMap).map(([name, count]) => ({ name, count }));
  chapterStats.value = stats;
  pieStats.value = stats;
};

const buildEventTrend = (records) => {
  eventTrendStats.value = events.value.map((e) => ({
    event: e.title,
    count: records.filter((r) => r.event_id === e.id).length,
  }));
};

const loadOverallAnalytics = async () => {
  loadingAnalytics.value = true;

  const { data, error } = await supabase.from("attendance").select(`
      id,
      event_id,
      members ( chapters ( name ) )
    `);

  loadingAnalytics.value = false;

  if (error) {
    console.error(error.message);
    return;
  }

  const records = data || [];
  totalAttendance.value = records.length;
  buildChapterStats(records);
  buildEventTrend(records);
};

const loadEventAnalytics = async () => {
  if (!selectedEvent.value) return;

  loadingAnalytics.value = true;

  const { data, error } = await supabase
    .from("attendance")
    .select(
      `
      id,
      event_id,
      members ( chapters ( name ) )
    `,
    )
    .eq("event_id", selectedEvent.value);

  loadingAnalytics.value = false;

  if (error) {
    console.error(error.message);
    return;
  }

  const records = data || [];
  totalAttendance.value = records.length;
  buildChapterStats(records);
  buildEventTrend(records);
};

const handleEventChange = () => {
  if (selectedEvent.value) {
    loadEventAnalytics();
  } else {
    loadOverallAnalytics();
  }
};

const maxChapterCount = computed(() => Math.max(1, ...chapterStats.value.map((c) => c.count)));
const maxTrendCount = computed(() => Math.max(1, ...eventTrendStats.value.map((e) => e.count)));

const pieTotal = computed(() => pieStats.value.reduce((s, c) => s + c.count, 0) || 1);

const pieGradient = computed(() => {
  let cumulative = 0;
  const stops = pieStats.value.map((c, i) => {
    const start = (cumulative / pieTotal.value) * 360;
    cumulative += c.count;
    const end = (cumulative / pieTotal.value) * 360;
    return `${palette[i % palette.length]} ${start}deg ${end}deg`;
  });
  return stops.length ? `conic-gradient(${stops.join(", ")})` : "none";
});

/* ================= IMPROVED LINE CHART ================= */
const chartW = 600;
const chartH = 260;
const padL = 36;
const padR = 16;
const padT = 20;
const padB = 34;
const plotW = chartW - padL - padR;
const plotH = chartH - padT - padB;

// "nice" max for the y-axis (rounds up to a clean step)
const niceMax = computed(() => {
  const max = maxTrendCount.value;
  if (max <= 5) return Math.max(5, max);
  const magnitude = Math.pow(10, Math.floor(Math.log10(max)));
  const step = magnitude / 2 || 1;
  return Math.ceil(max / step) * step;
});

const yTicks = computed(() => {
  const max = niceMax.value;
  const steps = 4;
  return Array.from({ length: steps + 1 }, (_, i) => Math.round((max / steps) * i)).reverse();
});

const lineDots = computed(() => {
  const data = eventTrendStats.value;
  if (!data.length) return [];
  const stepX = data.length > 1 ? plotW / (data.length - 1) : 0;
  const max = niceMax.value || 1;
  return data.map((d, i) => ({
    x: padL + (data.length > 1 ? i * stepX : plotW / 2),
    y: padT + plotH - (d.count / max) * plotH,
    label: d.event,
    count: d.count,
  }));
});

// smooth cubic-bezier path through the points
const smoothPath = (points) => {
  if (points.length < 2) return "";
  let path = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const midX = (p0.x + p1.x) / 2;
    path += ` C ${midX} ${p0.y}, ${midX} ${p1.y}, ${p1.x} ${p1.y}`;
  }
  return path;
};

const linePath = computed(() => smoothPath(lineDots.value));

const areaPath = computed(() => {
  const points = lineDots.value;
  if (points.length < 2) return "";
  const baseline = padT + plotH;
  const top = smoothPath(points);
  return `${top} L ${points[points.length - 1].x} ${baseline} L ${points[0].x} ${baseline} Z`;
});

const hoveredIndex = ref(null);

onMounted(async () => {
  await fetchEvents();
  loadOverallAnalytics();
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

      <button class="nav__item nav__item--logout" @click="requestLogout">
        <span class="nav__icon" v-html="icons.logout"></span>
        <span>Logout</span>
      </button>

      <div class="sidebar__footer">
        <span class="status-dot"></span>
        <span>System online</span>
      </div>
    </aside>

    <!-- MAIN CONTENT -->
    <main class="main">
      <div class="header">
        <h1>Dashboard</h1>
        <p>Bar • Line • Pie Chart Overview</p>
      </div>

      <!-- EVENT SELECT -->
      <div class="card">
        <select v-model="selectedEvent" @change="handleEventChange">
          <option value="">All Events (Overview)</option>
          <option v-for="e in events" :key="e.id" :value="e.id">
            {{ e.title }}
          </option>
        </select>
      </div>

      <!-- SUMMARY STATS -->
      <div class="stat-row">
        <div class="card stat">
          <span class="stat-label">{{
            isOverall ? "Total Attendance (All Events)" : "Attendance for This Event"
          }}</span>
          <span class="stat-value">{{ totalAttendance }}</span>
        </div>
        <div class="card stat">
          <span class="stat-label">Chapters Represented</span>
          <span class="stat-value">{{ chapterStats.length }}</span>
        </div>
      </div>

      <div v-if="loadingAnalytics" class="card">
        <p class="state">Loading analytics…</p>
      </div>

      <template v-else>
        <!-- ================= BAR CHART ================= -->
        <div v-if="chapterStats.length" class="card">
          <h2>Attendance by Chapter — {{ isOverall ? "All Events" : selectedEventTitle }}</h2>
          <div class="bars">
            <div v-for="c in chapterStats" :key="c.name" class="bar-row">
              <span class="bar-label">{{ c.name }}</span>
              <div class="bar-track">
                <div
                  class="bar-fill"
                  :style="{ width: (c.count / maxChapterCount) * 100 + '%' }"
                ></div>
              </div>
              <span class="bar-count">{{ c.count }}</span>
            </div>
          </div>
        </div>

        <!-- ================= LINE CHART (overall only) — REDESIGNED ================= -->
        <div v-if="isOverall && eventTrendStats.length" class="card">
          <div class="chart-head">
            <h2>Attendance Trend Across Events</h2>
            <span class="chart-badge">{{ eventTrendStats.length }} events</span>
          </div>

          <svg
            class="line-chart"
            :viewBox="`0 0 ${chartW} ${chartH}`"
            preserveAspectRatio="xMidYMid meet"
          >
            <defs>
              <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#c22a3d" stop-opacity="0.35" />
                <stop offset="100%" stop-color="#c22a3d" stop-opacity="0" />
              </linearGradient>
            </defs>

            <!-- gridlines + y-axis labels -->
            <g v-for="(tick, i) in yTicks" :key="i">
              <line
                :x1="padL"
                :x2="chartW - padR"
                :y1="padT + (plotH / (yTicks.length - 1)) * i"
                :y2="padT + (plotH / (yTicks.length - 1)) * i"
                class="grid-line"
              />
              <text
                :x="padL - 8"
                :y="padT + (plotH / (yTicks.length - 1)) * i"
                class="axis-label axis-label--y"
                text-anchor="end"
                dominant-baseline="middle"
              >
                {{ tick }}
              </text>
            </g>

            <!-- area fill -->
            <path v-if="areaPath" :d="areaPath" fill="url(#areaFill)" stroke="none" />

            <!-- line -->
            <path
              v-if="linePath"
              :d="linePath"
              fill="none"
              stroke="#e0495c"
              stroke-width="2.5"
              stroke-linecap="round"
              stroke-linejoin="round"
            />

            <!-- points -->
            <g
              v-for="(d, i) in lineDots"
              :key="i"
              @mouseenter="hoveredIndex = i"
              @mouseleave="hoveredIndex = null"
            >
              <circle
                :cx="d.x"
                :cy="d.y"
                :r="hoveredIndex === i ? 6 : 4"
                fill="#0f0f0f"
                stroke="#e0495c"
                stroke-width="2.5"
                class="dot"
              />
              <!-- invisible larger hit target -->
              <circle :cx="d.x" :cy="d.y" r="14" fill="transparent" />

              <!-- value label on hover -->
              <g v-if="hoveredIndex === i">
                <rect
                  :x="d.x - 20"
                  :y="d.y - 34"
                  width="40"
                  height="22"
                  rx="5"
                  fill="#1a1a1a"
                  stroke="#333"
                />
                <text :x="d.x" :y="d.y - 20" text-anchor="middle" class="tooltip-text">
                  {{ d.count }}
                </text>
              </g>

              <!-- x-axis labels -->
              <text :x="d.x" :y="chartH - 10" text-anchor="middle" class="axis-label axis-label--x">
                {{ d.label.length > 10 ? d.label.slice(0, 9) + "…" : d.label }}
                <title>{{ d.label }}</title>
              </text>
            </g>
          </svg>
        </div>

        <!-- ================= PIE CHART ================= -->
        <div v-if="pieStats.length" class="card pie-card">
          <h2>Chapter Share — {{ isOverall ? "All Events" : selectedEventTitle }}</h2>
          <div class="pie-wrap">
            <div class="pie" :style="{ background: pieGradient }"></div>
            <div class="legend">
              <div v-for="(c, i) in pieStats" :key="c.name" class="legend-item">
                <span class="swatch" :style="{ background: palette[i % palette.length] }"></span>
                <span>{{ c.name }}</span>
                <span class="legend-count">{{ c.count }}</span>
              </div>
            </div>
          </div>
        </div>
      </template>
    </main>

    <!-- LOGOUT CONFIRMATION MODAL -->
    <div v-if="showLogoutConfirm" class="modal-overlay" @click.self="cancelLogout">
      <div class="modal">
        <h3>Log out?</h3>
        <p>
          Are you sure you want to log out? You'll need to sign in again to access the dashboard.
        </p>
        <div class="modal-actions">
          <button class="modal-btn modal-btn--cancel" @click="cancelLogout" :disabled="loggingOut">
            Cancel
          </button>
          <button
            class="modal-btn modal-btn--confirm"
            @click="confirmLogout"
            :disabled="loggingOut"
          >
            {{ loggingOut ? "Logging out..." : "Logout" }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
@import url("https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&display=swap");

.layout {
  display: flex;
  min-height: 100vh;
  min-height: 100dvh;
  background: #0b0b0b;
  color: white;
  font-family: Arial;
}

/* MOBILE TOP BAR — hidden on desktop */
.mobile-topbar {
  display: none;
}

.hamburger-btn {
  background: none;
  border: none;
  color: #f3efe9;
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
  color: #f3efe9;
}

/* BACKDROP — hidden on desktop */
.sidebar-overlay {
  display: none;
}

/* SIDEBAR */
.sidebar {
  width: 240px;
  flex-shrink: 0;
  background: #131211;
  padding: 28px 20px;
  border-right: 1px solid rgba(255, 255, 255, 0.07);
  display: flex;
  flex-direction: column;
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  padding-bottom: 24px;
  margin-bottom: 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.07);
}

.brand__logo {
  width: 38px;
  height: 38px;
  flex-shrink: 0;
  object-fit: cover;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.14);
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
  color: #f3efe9;
}

.brand__tag {
  font-size: 11px;
  color: #6f6a63;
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
  color: #a39e96;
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
  background: #1b1917;
  color: #f3efe9;
}

.nav__item--active {
  background: rgba(156, 32, 48, 0.16);
  color: #f3efe9;
  border-left-color: #c22a3d;
}

.nav__item--logout {
  width: 100%;
  background: none;
  border: 1px solid transparent;
  cursor: pointer;
  font-family: inherit;
  margin-top: 10px;
  color: #c2766f;
}

.nav__item--logout:hover {
  background: rgba(194, 42, 61, 0.12);
  color: #ff6b6b;
}

.sidebar__footer {
  display: flex;
  align-items: center;
  gap: 8px;
  padding-top: 16px;
  border-top: 1px solid rgba(255, 255, 255, 0.07);
  font-size: 12px;
  color: #6f6a63;
}

.status-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #4ad17a;
  box-shadow: 0 0 0 3px rgba(74, 209, 122, 0.15);
}

/* MAIN */
.main {
  flex: 1;
  min-width: 0;
  padding: 25px;
  box-sizing: border-box;
}

.header h1 {
  color: #ff2e2e;
  margin: 0;
  font-size: 26px;
}

.header p {
  color: #888;
  margin: 4px 0 0;
}

.card {
  background: #151515;
  padding: 15px;
  margin-top: 15px;
  border-radius: 10px;
  border: 1px solid #222;
  box-sizing: border-box;
}

.card h2 {
  margin: 0 0 14px;
  font-size: 15px;
  color: #ddd;
}

select {
  width: 100%;
  padding: 10px;
  background: #0f0f0f;
  color: white;
  border: 1px solid #333;
  font-size: 14px;
  box-sizing: border-box;
}

/* STAT ROW */
.stat-row {
  display: flex;
  gap: 15px;
  flex-wrap: wrap;
}

.stat {
  flex: 1;
  min-width: 150px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.stat-label {
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: #888;
}

.stat-value {
  font-size: 22px;
  font-weight: bold;
  color: #fff;
}

.state {
  color: #888;
  font-size: 13px;
  margin: 0;
  text-align: center;
}

/* BAR CHART */
.bars {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.bar-row {
  display: grid;
  grid-template-columns: 110px 1fr 36px;
  align-items: center;
  gap: 10px;
}

.bar-label {
  font-size: 12px;
  color: #aaa;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.bar-track {
  background: #0f0f0f;
  border: 1px solid #222;
  border-radius: 6px;
  height: 14px;
  overflow: hidden;
}

.bar-fill {
  height: 100%;
  background: linear-gradient(90deg, #7a1620, #c22a3d);
  border-radius: 6px;
  transition: width 0.3s ease;
}

.bar-count {
  font-size: 12px;
  color: #ccc;
  text-align: right;
}

/* LINE CHART — REDESIGNED */
.chart-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 6px;
  gap: 10px;
  flex-wrap: wrap;
}

.chart-head h2 {
  margin: 0;
}

.chart-badge {
  font-size: 11px;
  color: #999;
  background: #0f0f0f;
  border: 1px solid #2a2a2a;
  padding: 4px 9px;
  border-radius: 20px;
  white-space: nowrap;
}

.line-chart {
  width: 100%;
  height: 260px;
  display: block;
  overflow: visible;
}

.grid-line {
  stroke: #232323;
  stroke-width: 1;
  shape-rendering: crispEdges;
}

.axis-label {
  fill: #777;
  font-size: 10px;
  font-family: Arial, sans-serif;
}

.axis-label--y {
  fill: #888;
}

.axis-label--x {
  fill: #999;
}

.dot {
  cursor: pointer;
  transition: r 0.15s ease;
}

.tooltip-text {
  fill: #fff;
  font-size: 11px;
  font-weight: 700;
  font-family: Arial, sans-serif;
}

/* PIE CHART */
.pie-wrap {
  display: flex;
  align-items: center;
  gap: 24px;
  flex-wrap: wrap;
}

.pie {
  width: 140px;
  height: 140px;
  border-radius: 50%;
  flex-shrink: 0;
}

.legend {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: #ccc;
}

.swatch {
  width: 10px;
  height: 10px;
  border-radius: 2px;
  flex-shrink: 0;
}

.legend-count {
  color: #888;
}

/* LOGOUT MODAL */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.65);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 300;
  padding: 16px;
  box-sizing: border-box;
}

.modal {
  width: 360px;
  max-width: 100%;
  background: #151515;
  border: 1px solid #2a2a2a;
  border-radius: 12px;
  padding: 24px;
  box-sizing: border-box;
}

.modal h3 {
  margin: 0 0 10px;
  color: #f3efe9;
  font-size: 16px;
}

.modal p {
  margin: 0 0 20px;
  color: #999;
  font-size: 13px;
  line-height: 1.5;
}

.modal-actions {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
  flex-wrap: wrap;
}

.modal-btn {
  padding: 9px 16px;
  border-radius: 7px;
  border: none;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.modal-btn--cancel {
  background: #0f0f0f;
  color: #ccc;
  border: 1px solid #333;
}

.modal-btn--cancel:hover {
  background: #1a1a1a;
}

.modal-btn--confirm {
  background: linear-gradient(90deg, #7a1620, #c22a3d);
  color: white;
}

.modal-btn--confirm:hover {
  opacity: 0.88;
}

.modal-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* ===================== RESPONSIVE ===================== */
@media (max-width: 880px) {
  .layout {
    flex-direction: column;
  }

  .mobile-topbar {
    display: flex;
    align-items: center;
    gap: 12px;
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    height: 56px;
    background: #131211;
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    padding: 0 14px;
    z-index: 250;
  }

  .sidebar-overlay {
    display: block;
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.6);
    z-index: 220;
  }

  .sidebar {
    position: fixed;
    top: 0;
    left: 0;
    height: 100vh;
    height: 100dvh;
    width: 264px;
    max-width: 80vw;
    transform: translateX(-100%);
    transition: transform 0.25s ease;
    z-index: 240;
    box-shadow: 4px 0 28px rgba(0, 0, 0, 0.5);
  }

  .sidebar--open {
    transform: translateX(0);
  }

  .main {
    padding: 16px;
    padding-top: 72px;
  }

  .header h1 {
    font-size: 22px;
  }
}

@media (max-width: 520px) {
  .main {
    padding: 12px;
    padding-top: 68px;
  }

  .card {
    padding: 12px;
  }

  .stat-row {
    gap: 10px;
  }

  .stat {
    min-width: 0;
    flex: 1 1 calc(50% - 5px);
  }

  .stat-value {
    font-size: 19px;
  }

  .bar-row {
    grid-template-columns: 78px 1fr 30px;
    gap: 8px;
  }

  .bar-label {
    font-size: 11px;
  }

  .line-chart {
    height: 210px;
  }

  .pie-wrap {
    justify-content: center;
    gap: 18px;
  }

  .pie {
    width: 120px;
    height: 120px;
  }

  .modal {
    padding: 18px;
  }
}
</style>
