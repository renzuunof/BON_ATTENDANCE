import { createRouter, createWebHistory } from "vue-router";
import LoginView from "../views/LoginView.vue";
import DashboardView from "../views/DashboardView.vue";
import MembersView from "../views/MembersView.vue";
import ChaptersView from "../views/ChaptersView.vue";
import QrGenerator from "../views/QrGenerator.vue";
import EventsView from "../views/EventsView.vue";
import AttendanceScanner from "../views/AttendanceScanner.vue";
import AttendanceDashboard from "../views/AttendanceDashboard.vue";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: "/",
      component: LoginView,
    },
    {
      path: "/dashboard",
      component: DashboardView,
    },
    {
      path: "/members",
      component: MembersView,
    },
    {
      path: "/chapters",
      component: ChaptersView,
    },
    {
      path: "/qr-generator",
      component: QrGenerator,
    },
    {
      path: "/events",
      component: EventsView,
    },
    {
      path: "/attendance-scanner",
      component: AttendanceScanner,
    },
    {
      path: "/attendance-dashboard",
      component: AttendanceDashboard,
    },
  ],
});
export default router;
