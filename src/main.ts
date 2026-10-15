import "./styles/style.css";
import { createGame } from "./game";

const app = document.querySelector<HTMLDivElement>("#app");

if (!app) {
  throw new Error('Unable to start StarFolio: the "#app" element is missing.');
}

createGame(app);
