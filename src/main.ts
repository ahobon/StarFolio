import "./styles/global.css";
import { createApp } from "vue";
import App from "./App.vue";
import { router } from "./router";

const app = document.querySelector<HTMLDivElement>("#app");

if (!app) {
  throw new Error('Unable to start StarFolio: the "#app" element is missing.');
}

createApp(App).use(router).mount(app);
