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

/* ---------------- EXISTING LOGIC (unchanged) ---------------- */
const events = ref([]);
const eventId = ref("");
const qrInput = ref("");
const message = ref("");
const messageType = ref(""); // "success" | "warning" | "error"
const loading = ref(false);

const fetchEvents = async () => {
  const { data, error } = await supabase
    .from("events")
    .select("id, title, event_date")
    .order("event_date", { ascending: true });

  if (error) {
    console.error("Fetch events error:", error.message);
    return;
  }

  events.value = data || [];
};

const scanQR = async () => {
  message.value = "";
  messageType.value = "";

  if (!eventId.value || !qrInput.value) {
    message.value = "⚠ Please select event and scan QR";
    messageType.value = "warning";
    return;
  }

  loading.value = true;

  try {
    const { data: member, error: memberError } = await supabase
      .from("members")
      .select("id, name, qr_token")
      .eq("qr_token", qrInput.value)
      .single();

    if (memberError || !member) {
      message.value = "❌ Invalid QR Code";
      messageType.value = "error";
      loading.value = false;
      return;
    }

    const { data: existing } = await supabase
      .from("attendance")
      .select("id")
      .eq("event_id", eventId.value)
      .eq("member_id", member.id)
      .maybeSingle();

    if (existing) {
      message.value = "⚠ Already marked present";
      messageType.value = "warning";
      loading.value = false;
      return;
    }
    const { data: eventData, error: eventError } = await supabase
      .from("events")
      .select("event_date, title")
      .eq("id", eventId.value)
      .single();

    if (eventError || !eventData) {
      message.value = "Event not found";
      loading.value = false;
      return;
    }

    const today = new Date().toISOString().split("T")[0];

    if (eventData.event_date !== today) {
      message.value = `Attendance is only allowed on ${eventData.event_date}`;
      loading.value = false;
      return;
    }

    const { error } = await supabase.from("attendance").insert([
      {
        event_id: eventId.value,
        member_id: member.id,
        qr_token: qrInput.value,
        time_in: new Date().toISOString(),
      },
    ]);

    if (error) {
      message.value = error.message;
      messageType.value = "error";
      loading.value = false;
      return;
    }

    message.value = `✅ Attendance recorded: ${member.name}`;
    messageType.value = "success";
    qrInput.value = "";
  } catch (err) {
    message.value = "❌ Unexpected error occurred";
    messageType.value = "error";
    console.error(err);
  }

  loading.value = false;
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

    <!-- MAIN CONTENT -->
    <main class="main">
      <div class="scanner-wrap">
        <div class="card">
          <h1>QR Attendance Scanner</h1>
          <p class="sub">Select an event, then scan or paste a member's QR token.</p>

          <!-- EVENT SELECT -->
          <select v-model="eventId">
            <option value="">Select Event</option>
            <option v-for="e in events" :key="e.id" :value="e.id">
              {{ e.title }} - {{ e.event_date }}
            </option>
          </select>

          <!-- QR INPUT (temporary scanner) -->
          <input v-model="qrInput" placeholder="Scan / Paste QR Token" @keyup.enter="scanQR" />

          <button @click="scanQR" :disabled="loading">
            {{ loading ? "Processing..." : "Mark Attendance" }}
          </button>

          <p v-if="message" class="msg" :class="`msg--${messageType}`">{{ message }}</p>
        </div>
      </div>
    </main>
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
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 25px;
}

.scanner-wrap {
  width: 100%;
  display: flex;
  justify-content: center;
}

.card {
  background: #151515;
  padding: 28px;
  border-radius: 12px;
  border: 1px solid #222;
  width: 400px;
  max-width: 100%;
}

h1 {
  color: #ff2e2e;
  margin: 0 0 6px;
}

.sub {
  color: #888;
  font-size: 13px;
  margin: 0 0 18px;
}

select,
input {
  width: 100%;
  padding: 11px;
  margin-bottom: 10px;
  background: #0f0f0f;
  border: 1px solid #333;
  color: white;
  border-radius: 7px;
  font-family: inherit;
  font-size: 13.5px;
}

select:focus,
input:focus {
  outline: none;
  border-color: #c22a3d;
  box-shadow: 0 0 0 3px rgba(156, 32, 48, 0.16);
}

button {
  width: 100%;
  padding: 11px;
  background: #9c2030;
  border: none;
  color: white;
  cursor: pointer;
  font-weight: bold;
  border-radius: 7px;
  font-size: 13.5px;
  transition:
    background 0.15s ease,
    opacity 0.15s ease;
}

button:hover:not(:disabled) {
  background: #c22a3d;
}

button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.msg {
  margin-top: 14px;
  padding: 10px 12px;
  border-radius: 7px;
  font-size: 13.5px;
  text-align: center;
}

.msg--success {
  background: rgba(74, 209, 122, 0.12);
  color: #4ad17a;
  border: 1px solid rgba(74, 209, 122, 0.25);
}

.msg--warning {
  background: rgba(224, 173, 60, 0.12);
  color: #e0ad3c;
  border: 1px solid rgba(224, 173, 60, 0.25);
}

.msg--error {
  background: rgba(194, 42, 61, 0.12);
  color: #e0495c;
  border: 1px solid rgba(194, 42, 61, 0.25);
}

/* ================= RESPONSIVE ================= */
@media (max-width: 900px) {
  .layout {
    flex-direction: column;
  }

  .mobile-topbar {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 14px 16px;
    background: #131211;
    border-bottom: 1px solid rgba(255, 255, 255, 0.07);
    position: sticky;
    top: 0;
    z-index: 30;
  }

  .sidebar-overlay {
    display: block;
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.55);
    z-index: 39;
  }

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
    padding: 16px;
  }

  .card {
    width: 100%;
    padding: 22px;
  }
}

@media (max-width: 480px) {
  h1 {
    font-size: 19px;
  }
}
</style>
