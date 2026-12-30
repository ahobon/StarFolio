import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import tailwindcss from "@tailwindcss/vite";

// GitHub Pages serves the site from /StarFolio/, while Netlify serves it from
// the domain root. Netlify sets NETLIFY=true during its builds.
const base = process.env.NETLIFY === "true" ? "/" : "/StarFolio/";

export default defineConfig({
  base,
  plugins: [vue(), tailwindcss()],
});
