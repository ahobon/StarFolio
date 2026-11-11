import { createRouter, createWebHistory, type RouteRecordRaw } from "vue-router";
import { Galaxy } from "../models/Galaxy";
import HomePage from "../views/HomePage.vue";
import NotFoundPage from "../views/NotFoundPage.vue";
import ProjectPage from "../views/ProjectPage.vue";

const HOME_PATH = "/StarFolio/home";
const galaxy = new Galaxy();
galaxy.initPlanets();

const routes: RouteRecordRaw[] = [
  {
    path: "/",
    redirect: (to) => ({ path: HOME_PATH, query: to.query, hash: to.hash }),
  },
  {
    path: "/StarFolio",
    redirect: (to) => ({ path: HOME_PATH, query: to.query, hash: to.hash }),
  },
  {
    path: "/home",
    redirect: (to) => ({ path: HOME_PATH, query: to.query, hash: to.hash }),
  },
  { path: HOME_PATH, component: HomePage },
  ...galaxy.getPlanets().map((planet) => ({
    path: planet.getRoute(),
    component: ProjectPage,
  })),
  { path: "/404", component: NotFoundPage },
  { path: "/:pathMatch(.*)/404", component: NotFoundPage },
  {
    path: "/:pathMatch(.*)*",
    redirect: (to) => ({
      path: `${to.path.replace(/\/+$/, "")}/404`,
      query: to.query,
      hash: to.hash,
    }),
  },
];

export const router = createRouter({
  history: createWebHistory(),
  routes,
});