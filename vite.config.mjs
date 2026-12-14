import { defineConfig } from "vite";

export default defineConfig({
  base: "./",
  server: { open: "/notebooks/jaemin.html" },
  preview: { open: "/notebooks/jaemin.html" },
  build: { rolldownOptions: { input: "notebooks/jaemin.html" } },
});
