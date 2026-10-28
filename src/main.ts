import "./styles/style.css";
import { createGame } from "./game";
import { renderProjectPage } from "./pages/ProjectPage";
import { renderNotFoundPage } from "./pages/NotFoundPage";
import { Galaxy } from "./backend/models/Galaxy";

const app = document.querySelector<HTMLDivElement>("#app");

if (!app) {
  throw new Error('Unable to start StarFolio: the "#app" element is missing.');
}

const HOME_PATH = "/StarFolio/home";
const pathname = window.location.pathname;
const galaxy = new Galaxy();
galaxy.initPlanets();
const projectPaths = galaxy.getPlanets().map((planet) => planet.getPageWay());

if (pathname === "/" || pathname === "" || pathname === "/home") {
  window.history.replaceState(
    window.history.state,
    "",
    `${HOME_PATH}${window.location.search}${window.location.hash}`
  );
  createGame(app);
} else if (pathname === HOME_PATH) {
  createGame(app);
} else if (projectPaths.includes(pathname)) {
  renderProjectPage(app);
} else if (pathname === "/404" || pathname.endsWith("/404")) {
  renderNotFoundPage(app);
} else {
  const originalPath = pathname.replace(/\/+$/, "");
  const errorPath = `${originalPath}/404`;
  window.history.replaceState(
    window.history.state,
    "",
    `${errorPath}${window.location.search}${window.location.hash}`
  );
  renderNotFoundPage(app);
}
