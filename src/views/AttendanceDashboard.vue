<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";
import { useRoute } from "vue-router";
import { supabase } from "../lib/supabase";
import bonLogo from "../image/bon.jpg";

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
};

const isActive = (path) => route.path === path || route.path.startsWith(path + "/");

/* ---------------- MOBILE SIDEBAR ---------------- */
const sidebarOpen = ref(false);
const toggleSidebar = () => (sidebarOpen.value = !sidebarOpen.value);
const closeSidebar = () => (sidebarOpen.value = false);

// Close sidebar on route change or outside click
const handleOverlayClick = () => closeSidebar();

// Close sidebar when window resizes to desktop
const handleResize = () => {
  if (window.innerWidth >= 768) closeSidebar();
};
onMounted(() => window.addEventListener("resize", handleResize));
onUnmounted(() => window.removeEventListener("resize", handleResize));

/* ---------------- STATE ---------------- */
const events = ref([]);
const selectedEvent = ref("");
const attendance = ref([]);
const loading = ref(false);

const chapters = ref([]);
const selectedChapter = ref("");

/* ---------------- FETCH EVENTS ---------------- */
const fetchEvents = async () => {
  const { data, error } = await supabase
    .from("events")
    .select("id, title, event_date")
    .order("event_date", { ascending: false });

  if (error) {
    console.error(error.message);
    return;
  }
  events.value = data || [];
};

/* ---------------- FETCH CHAPTERS ---------------- */
const fetchChapters = async () => {
  const { data, error } = await supabase.from("chapters").select("id, name").order("name");
  if (error) {
    console.error(error.message);
    return;
  }
  chapters.value = data || [];
};

/* ---------------- FETCH ATTENDANCE ---------------- */
const fetchAttendance = async () => {
  if (!selectedEvent.value) {
    attendance.value = [];
    return;
  }
  loading.value = true;

  const { data, error } = await supabase
    .from("attendance")
    .select(`id, time_in, members ( name, qr_token, chapters ( name ) )`)
    .eq("event_id", selectedEvent.value)
    .order("time_in", { ascending: false });

  loading.value = false;
  if (error) {
    console.error(error.message);
    return;
  }
  attendance.value = data || [];
};

/* ---------------- COMPUTED ---------------- */
const filteredAttendance = computed(() => {
  if (!selectedChapter.value) return attendance.value;
  return attendance.value.filter((a) => a.members?.chapters?.name === selectedChapter.value);
});

const chapterSummary = computed(() => {
  const map = {};
  attendance.value.forEach((a) => {
    const name = a.members?.chapters?.name || "Unknown";
    map[name] = (map[name] || 0) + 1;
  });
  return Object.entries(map)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);
});

const handleEventChange = () => {
  selectedChapter.value = "";
  fetchAttendance();
};

/* ---------------- DELETE ---------------- */
const deleteAttendance = async (id) => {
  if (!confirm("Are you sure you want to delete this attendance record?")) return;
  const { error } = await supabase.from("attendance").delete().eq("id", id);
  if (error) {
    alert(error.message);
    return;
  }
  alert("Attendance record deleted.");
  fetchAttendance();
};

/* ---------------- FORMAT DATE ---------------- */
const formatDate = (date) =>
  new Date(date).toLocaleString("en-PH", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
  });

const formatDateShort = (date) =>
  new Date(date).toLocaleString("en-PH", {
    timeZone: "Asia/Manila",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

const selectedEventTitle = computed(() => {
  const match = events.value.find((e) => e.id === selectedEvent.value);
  return match ? match.title : "attendance";
});

/* ---------------- EXPORT ---------------- */
const sanitizeFilename = (str) =>
  (str || "export")
    .toString()
    .trim()
    .replace(/[^a-z0-9]+/gi, "_")
    .toLowerCase();

const csvEscape = (val) => {
  const str = String(val ?? "");
  return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
};

const buildCsvRows = (records) => {
  const header = ["Name", "Chapter", "Time In"];
  const rows = records.map((a) => [
    a.members?.name || "",
    a.members?.chapters?.name || "Unknown",
    formatDate(a.time_in),
  ]);
  return [header, ...rows];
};

const downloadCsv = (rows, filenameBase) => {
  const csvContent = rows.map((row) => row.map(csvEscape).join(",")).join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${sanitizeFilename(filenameBase)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
};

const exportFilteredCsv = () => {
  if (!filteredAttendance.value.length) {
    alert("No attendance records to export.");
    return;
  }
  const label = selectedChapter.value || "overall";
  downloadCsv(
    buildCsvRows(filteredAttendance.value),
    `attendance_${selectedEventTitle.value}_${label}`,
  );
};

onMounted(() => {
  fetchEvents();
  fetchChapters();
});
</script>

<template>
  <div class="layout">
    <!-- MOBILE TOPBAR -->
    <header class="topbar">
      <button class="hamburger" @click="toggleSidebar" aria-label="Toggle menu">
        <span :class="['hamburger__line', { 'hamburger__line--open': sidebarOpen }]"></span>
        <span :class="['hamburger__line', { 'hamburger__line--open': sidebarOpen }]"></span>
        <span :class="['hamburger__line', { 'hamburger__line--open': sidebarOpen }]"></span>
      </button>
      <div class="topbar__brand">
        <img :src="bonLogo" alt="Boys of North" class="topbar__logo" />
        <span class="topbar__name">Boys of North</span>
      </div>
    </header>

    <!-- OVERLAY -->
    <div v-if="sidebarOpen" class="overlay" @click="handleOverlayClick"></div>

    <!-- SIDEBAR -->
    <aside class="sidebar" :class="{ 'sidebar--open': sidebarOpen }">
      <div class="brand">
        <img :src="bonLogo" alt="Boys of North" class="brand__logo" />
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
          @click="closeSidebar"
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

    <!-- MAIN CONTENT -->
    <main class="main">
      <div class="header">
        <h1>Attendance Dashboard</h1>
        <p>Attendance Monitoring &amp; Reports</p>
      </div>

      <!-- EVENT SELECT -->
      <div class="card">
        <select v-model="selectedEvent" @change="handleEventChange">
          <option value="">Select Event</option>
          <option v-for="event in events" :key="event.id" :value="event.id">
            {{ event.title }} — {{ event.event_date }}
          </option>
        </select>
      </div>

      <!-- STATS + FILTER + EXPORT -->
      <div class="toolbar-row">
        <div class="stat-card">
          <h3>Total Attendance</h3>
          <p>{{ attendance.length }}</p>
        </div>

        <div class="card filter-card">
          <label class="filter-label">Filter by Chapter</label>
          <select v-model="selectedChapter">
            <option value="">All Chapters</option>
            <option v-for="c in chapterSummary" :key="c.name" :value="c.name">
              {{ c.name }} ({{ c.count }})
            </option>
          </select>
        </div>

        <div class="card export-card">
          <label class="filter-label">Export {{ selectedChapter || "Overall" }}</label>
          <div class="export-buttons">
            <button
              class="export-btn export-btn--csv"
              @click="exportFilteredCsv"
              :disabled="!selectedEvent"
            >
              Export CSV
            </button>
          </div>
        </div>
      </div>

      <!-- TABLE -->
      <div v-if="loading" class="card">
        <p class="state">Loading attendance…</p>
      </div>

      <div v-else class="card table-card">
        <div class="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Chapter</th>
                <th>Time In</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              <tr v-for="a in filteredAttendance" :key="a.id">
                <td class="name-cell">{{ a.members?.name }}</td>
                <td class="chapter-cell">{{ a.members?.chapters?.name || "Unknown" }}</td>
                <td class="time-cell">
                  <span class="time-full">{{ formatDate(a.time_in) }}</span>
                  <span class="time-short">{{ formatDateShort(a.time_in) }}</span>
                </td>
                <td>
                  <button class="delete-btn" @click="deleteAttendance(a.id)">Delete</button>
                </td>
              </tr>

              <tr v-if="filteredAttendance.length === 0">
                <td colspan="4" class="state">No attendance records found.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
@import url("https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&display=swap");

/* ===== BASE RESET ===== */
*,
*::before,
*::after {
  box-sizing: border-box;
}

/* ===== LAYOUT ===== */
.layout {
  display: flex;
  min-height: 100vh;
  background: #0b0b0b;
  color: white;
  font-family: Arial, sans-serif;
}

/* ===== MOBILE TOPBAR (hidden on desktop) ===== */
.topbar {
  display: none;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 200;
  height: 56px;
  background: #131211;
  border-bottom: 1px solid rgba(255, 255, 255, 0.07);
  align-items: center;
  padding: 0 16px;
  gap: 14px;
}

.topbar__brand {
  display: flex;
  align-items: center;
  gap: 10px;
}

.topbar__logo {
  width: 30px;
  height: 30px;
  border-radius: 6px;
  object-fit: cover;
  border: 1px solid rgba(255, 255, 255, 0.14);
}

.topbar__name {
  font-family: "Fraunces", serif;
  font-weight: 600;
  font-size: 14px;
  color: #f3efe9;
}

/* ===== HAMBURGER ===== */
.hamburger {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 5px;
  width: 36px;
  height: 36px;
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px;
  flex-shrink: 0;
}

.hamburger__line {
  display: block;
  width: 22px;
  height: 2px;
  background: #a39e96;
  border-radius: 2px;
  transition:
    transform 0.22s ease,
    opacity 0.22s ease;
  transform-origin: center;
}

.hamburger__line--open:nth-child(1) {
  transform: translateY(7px) rotate(45deg);
}
.hamburger__line--open:nth-child(2) {
  opacity: 0;
}
.hamburger__line--open:nth-child(3) {
  transform: translateY(-7px) rotate(-45deg);
}

/* ===== OVERLAY ===== */
.overlay {
  display: none;
  position: fixed;
  inset: 0;
  z-index: 150;
  background: rgba(0, 0, 0, 0.55);
}

/* ===== SIDEBAR ===== */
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
  min-height: 44px; /* touch target */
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
  background: #2ac25d;
  box-shadow: 0 0 0 3px rgba(74, 209, 122, 0.15);
  flex-shrink: 0;
}

/* ===== MAIN ===== */
.main {
  flex: 1;
  min-width: 0;
  padding: 25px;
}

.header h1 {
  color: #ff2e2e;
  margin: 0;
  font-size: clamp(20px, 4vw, 28px);
}
.header p {
  color: #888;
  margin: 4px 0 0;
  font-size: 14px;
}

/* ===== CARD ===== */
.card {
  background: #151515;
  border: 1px solid #222;
  border-radius: 12px;
  padding: 15px;
  margin-top: 15px;
}

select {
  width: 100%;
  padding: 12px;
  background: #0f0f0f;
  color: white;
  border: 1px solid #333;
  border-radius: 8px;
  font-size: 14px;
  min-height: 44px;
  -webkit-appearance: none;
  appearance: none;
}

.state {
  color: #888;
  font-size: 13px;
  text-align: center;
  padding: 20px 0;
}

/* ===== TOOLBAR ROW ===== */
.toolbar-row {
  display: flex;
  gap: 15px;
  margin-top: 15px;
  flex-wrap: wrap;
}

.stat-card {
  flex: 1;
  min-width: 140px;
  background: #151515;
  border: 1px solid #222;
  border-radius: 12px;
  padding: 15px;
}

.stat-card h3 {
  color: #999;
  margin: 0 0 6px;
  font-size: 13px;
}
.stat-card p {
  font-size: 30px;
  color: #ff2e2e;
  font-weight: bold;
  margin: 0;
}

.filter-card,
.export-card {
  flex: 1;
  min-width: 180px;
  margin-top: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.filter-label {
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: #888;
}

.export-buttons {
  display: flex;
  gap: 8px;
}

.export-btn {
  flex: 1;
  padding: 12px 10px;
  border: none;
  border-radius: 7px;
  font-weight: 700;
  font-size: 13px;
  cursor: pointer;
  min-height: 44px;
}

.export-btn--csv {
  background: linear-gradient(90deg, #167a20, #2ac25d);
  color: white;
}

.export-btn--csv:hover {
  opacity: 0.88;
}
.export-btn:disabled {
  background: #333;
  cursor: not-allowed;
}

/* ===== TABLE ===== */
.table-card {
  padding: 0;
  overflow: hidden;
}

.table-scroll {
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
}

table {
  width: 100%;
  border-collapse: collapse;
  min-width: 480px;
}

th {
  text-align: left;
  color: #ff2e2e;
  border-bottom: 1px solid #333;
  padding: 12px 14px;
  font-size: 13px;
  white-space: nowrap;
}

td {
  border-bottom: 1px solid #222;
  padding: 12px 14px;
  font-size: 13px;
}
tr:last-child td {
  border-bottom: none;
}

.name-cell {
  font-weight: 500;
  color: #eee;
}
.chapter-cell {
  color: #ccc;
}

/* Show short date on mobile, full date on desktop */
.time-short {
  display: none;
  color: #aaa;
}
.time-full {
  color: #aaa;
}

.delete-btn {
  background: #ff2e2e;
  color: white;
  border: none;
  padding: 8px 14px;
  border-radius: 6px;
  cursor: pointer;
  font-weight: bold;
  font-size: 12px;
  min-height: 36px;
  white-space: nowrap;
}

.delete-btn:hover {
  background: #d90000;
}

/* ===== RESPONSIVE: TABLET ===== */
@media (max-width: 900px) {
  .toolbar-row {
    flex-direction: column;
  }
  .filter-card,
  .export-card {
    min-width: unset;
  }
  .stat-card {
    min-width: unset;
  }
}

/* ===== RESPONSIVE: MOBILE ===== */
@media (max-width: 767px) {
  /* Show topbar, hide desktop sidebar brand */
  .topbar {
    display: flex;
  }
  .overlay {
    display: block;
  }

  /* Sidebar becomes a drawer */
  .sidebar {
    position: fixed;
    top: 0;
    left: 0;
    bottom: 0;
    z-index: 160;
    width: 260px;
    transform: translateX(-100%);
    transition: transform 0.25s cubic-bezier(0.4, 0, 0.2, 1);
    padding-top: 20px;
    overflow-y: auto;
  }

  .sidebar--open {
    transform: translateX(0);
  }

  /* Push main content below topbar */
  .main {
    padding: 72px 14px 20px;
    margin-left: 0;
  }

  .layout {
    flex-direction: column;
  }

  /* Shorter stat number on mobile */
  .stat-card p {
    font-size: 24px;
  }

  /* Switch to short date */
  .time-full {
    display: none;
  }
  .time-short {
    display: inline;
  }

  /* Make table cells a bit more compact */
  th,
  td {
    padding: 10px 10px;
  }
}

@media (max-width: 380px) {
  .main {
    padding-left: 10px;
    padding-right: 10px;
  }
}
</style>
