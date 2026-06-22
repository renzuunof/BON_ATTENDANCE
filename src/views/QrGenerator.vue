<script setup>
import { ref, onMounted } from "vue";
import { useRoute } from "vue-router";
import QRCode from "qrcode";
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
};

const isActive = (path) => route.path === path || route.path.startsWith(path + "/");

/* ---------------- MOBILE NAV ---------------- */
const mobileNavOpen = ref(false);
const toggleMobileNav = () => (mobileNavOpen.value = !mobileNavOpen.value);
const closeMobileNav = () => (mobileNavOpen.value = false);

/* ---------------- EXISTING QR LOGIC (unchanged) ---------------- */
const members = ref([]);
const qrImages = ref({});
const loadingMembers = ref(false);
const search = ref("");

const fetchMembers = async () => {
  loadingMembers.value = true;
  const { data, error } = await supabase.from("members").select("id, name, qr_token");
  loadingMembers.value = false;
  if (error) {
    console.error(error.message);
    return;
  }
  members.value = data || [];
  generateQRs();
};

const generateQRs = async () => {
  const qrMap = {};
  for (const member of members.value) {
    try {
      const url = await QRCode.toDataURL(member.qr_token, {
        width: 240,
        margin: 1,
        color: { dark: "#1a1a1a", light: "#ffffff" },
      });
      qrMap[member.id] = url;
    } catch (err) {
      console.error("QR error:", err);
    }
  }
  qrImages.value = qrMap;
};

const filteredMembers = ref([]);
const filterMembers = () => {
  const q = search.value.trim().toLowerCase();
  filteredMembers.value = !q
    ? members.value
    : members.value.filter(
        (m) => m.name?.toLowerCase().includes(q) || m.qr_token?.toLowerCase().includes(q),
      );
};

const downloadQR = (member) => {
  const url = qrImages.value[member.id];
  if (!url) return;
  const link = document.createElement("a");
  link.href = url;
  link.download = `${member.name || "member"}-qr.png`;
  link.click();
};

onMounted(async () => {
  await fetchMembers();
  filterMembers();
});
</script>

<template>
  <div class="layout">
    <!-- MOBILE TOPBAR -->
    <header class="mobile-topbar">
      <button class="burger" @click="toggleMobileNav" aria-label="Toggle menu">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path v-if="!mobileNavOpen" d="M4 6h16M4 12h16M4 18h16" stroke-linecap="round" />
          <path v-else d="M6 6l12 12M6 18L18 6" stroke-linecap="round" />
        </svg>
      </button>
      <div class="mobile-brand">
        <img
          src="https://scontent-mnl1-2.xx.fbcdn.net/v/t39.30808-6/488049288_122176773224107767_5088968417746973305_n.jpg?stp=dst-jpg_tt6&cstp=mx960x960&ctp=s960x960&_nc_cat=105&ccb=1-7&_nc_sid=6ee11a&_nc_eui2=AeFJFHECS9KzuQzrfPZvMD2MbjgpIpvYA8VuOCkim9gDxSrJy6lmD_AK19oucMP7FSs5NJC97up_hvnLsJ1Pxtyx&_nc_ohc=krY86WdVXwoQ7kNvwFUgmDb&_nc_oc=AdrifV5hFY52xCno2Ft3Gm2AHKFM9rfcNhMH9AH0AnOKPWABQ5pBSpBW_PO4mklcplw&_nc_zt=23&_nc_ht=scontent-mnl1-2.xx&_nc_gid=_zzMhnYD-d9tXZAWELUiQA&_nc_ss=7b2a8&oh=00_Af-DPw1YNpvKMJUaQgvm69Tyn-APqDBujWiGdAtNBc-J8A&oe=6A3AB873"
          alt="Boys of North"
          class="mobile-brand__logo"
        />
        <span class="mobile-brand__name">Boys of North</span>
      </div>
    </header>

    <!-- MOBILE OVERLAY -->
    <div v-if="mobileNavOpen" class="overlay" @click="closeMobileNav"></div>

    <!-- SIDEBAR -->
    <aside class="sidebar" :class="{ 'sidebar--open': mobileNavOpen }">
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
          @click="closeMobileNav"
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
        <h1>QR Generator</h1>
        <p>Member QR Codes</p>
      </div>

      <!-- SEARCH / SUMMARY -->
      <div class="card">
        <div class="toolbar">
          <input
            v-model="search"
            @input="filterMembers"
            type="text"
            placeholder="Search by name or token…"
            class="search-input"
          />
          <span class="count-badge">{{ filteredMembers.length }} member(s)</span>
        </div>
      </div>

      <div v-if="loadingMembers" class="card">
        <p class="state">Loading members…</p>
      </div>

      <div v-else-if="!filteredMembers.length" class="card">
        <p class="state">No members found.</p>
      </div>

      <!-- GRID -->
      <div v-else class="grid">
        <div class="qr-card" v-for="m in filteredMembers" :key="m.id">
          <div class="qr-card__img-wrap">
            <img v-if="qrImages[m.id]" :src="qrImages[m.id]" alt="QR Code" />
            <div v-else class="qr-card__placeholder">Generating…</div>
          </div>
          <h3>{{ m.name }}</h3>
          <p class="token">{{ m.qr_token }}</p>
          <button class="download-btn" @click="downloadQR(m)" :disabled="!qrImages[m.id]">
            Download
          </button>
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
@import url("https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&display=swap");

/* ─── BASE ─────────────────────────────────────────── */
.layout {
  display: flex;
  min-height: 100vh;
  background: #0b0b0b;
  color: white;
  font-family: Arial;
}

/* ─── MOBILE TOPBAR (hidden on desktop) ────────────── */
.mobile-topbar {
  display: none;
}

/* ─── OVERLAY ───────────────────────────────────────── */
.overlay {
  display: none;
}

/* ─── SIDEBAR ───────────────────────────────────────── */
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

/* ─── MAIN ──────────────────────────────────────────── */
.main {
  flex: 1;
  min-width: 0;
  padding: 25px;
}

.header h1 {
  color: #ff2e2e;
  margin: 0;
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
}

.state {
  color: #888;
  font-size: 13px;
  margin: 0;
  text-align: center;
}

/* ─── TOOLBAR ───────────────────────────────────────── */
.toolbar {
  display: flex;
  align-items: center;
  gap: 12px;
}

.search-input {
  flex: 1;
  padding: 10px 12px;
  background: #0f0f0f;
  color: white;
  border: 1px solid #333;
  border-radius: 6px;
  font-size: 13px;
}

.search-input:focus {
  outline: none;
  border-color: #c22a3d;
}

.count-badge {
  font-size: 12px;
  color: #aaa;
  background: #0f0f0f;
  border: 1px solid #333;
  padding: 6px 10px;
  border-radius: 6px;
  white-space: nowrap;
}

/* ─── GRID ──────────────────────────────────────────── */
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 15px;
  margin-top: 15px;
}

.qr-card {
  background: #151515;
  padding: 18px;
  border-radius: 10px;
  border: 1px solid #222;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  transition: border-color 0.15s ease;
}

.qr-card:hover {
  border-color: #c22a3d;
}

.qr-card__img-wrap {
  width: 180px;
  height: 180px;
  border-radius: 8px;
  background: #fff;
  border: 2px solid #c22a3d;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.qr-card__img-wrap img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.qr-card__placeholder {
  font-size: 11px;
  color: #999;
}

.qr-card h3 {
  margin: 12px 0 2px;
  color: #f3efe9;
  font-size: 14px;
}

.token {
  font-size: 11px;
  color: #888;
  word-break: break-all;
  margin: 0 0 10px;
}

.download-btn {
  width: 100%;
  padding: 8px;
  background: linear-gradient(90deg, #7a1620, #c22a3d);
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  transition: opacity 0.15s ease;
}

.download-btn:hover {
  opacity: 0.88;
}

.download-btn:disabled {
  background: #333;
  cursor: not-allowed;
}

/* ═══════════════════════════════════════════════════════
   MOBILE  ≤ 768px
═══════════════════════════════════════════════════════ */
@media (max-width: 768px) {
  /* Layout becomes a plain block — sidebar is fully out of flow */
  .layout {
    display: block;
    padding-top: 57px; /* exact height of the topbar so content never hides under it */
  }

  /* ── Topbar ── */
  .mobile-topbar {
    display: flex;
    align-items: center;
    gap: 12px;
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    height: 57px;
    z-index: 200;
    background: #131211;
    padding: 0 16px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.07);
  }

  .burger {
    background: none;
    border: none;
    color: #f3efe9;
    cursor: pointer;
    padding: 4px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .burger svg {
    width: 22px;
    height: 22px;
  }

  .mobile-brand {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .mobile-brand__logo {
    width: 32px;
    height: 32px;
    border-radius: 7px;
    object-fit: cover;
    border: 1px solid rgba(255, 255, 255, 0.14);
  }

  .mobile-brand__name {
    font-family: "Fraunces", serif;
    font-weight: 600;
    font-size: 15px;
    color: #f3efe9;
  }

  /* ── Overlay ── */
  .overlay {
    display: block;
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.65);
    z-index: 299;
  }

  /* ── Sidebar: fully out of flow, slides in from left ── */
  .sidebar {
    position: fixed;
    top: 0;
    left: 0;
    height: 100dvh;
    width: 260px;
    z-index: 300;
    transform: translateX(-100%);
    transition: transform 0.25s ease;
    overflow-y: auto;
    /* keep its own background so it doesn't bleed */
    background: #131211;
    border-right: 1px solid rgba(255, 255, 255, 0.07);
  }

  .sidebar--open {
    transform: translateX(0);
  }

  /* ── Main: full-width block, never shares row with sidebar ── */
  .main {
    display: block;
    width: 100%;
    padding: 16px;
    box-sizing: border-box;
  }

  .header h1 {
    font-size: 22px;
  }

  .toolbar {
    flex-wrap: wrap;
  }

  .search-input {
    font-size: 14px;
    padding: 10px 12px;
  }

  /* Single-column card grid */
  .grid {
    grid-template-columns: 1fr;
  }

  .qr-card {
    width: 100%;
    box-sizing: border-box;
  }

  .qr-card__img-wrap {
    width: 180px;
    height: 180px;
  }

  .download-btn {
    font-size: 14px;
    padding: 10px;
  }
}

/* ═══════════════════════════════════════════════════════
   SMALL MOBILE  ≤ 400px
═══════════════════════════════════════════════════════ */
@media (max-width: 400px) {
  .qr-card__img-wrap {
    width: 150px;
    height: 150px;
  }

  .count-badge {
    font-size: 11px;
    padding: 5px 8px;
  }
}
</style>
