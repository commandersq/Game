import { defineConfig } from "vite";

export default defineConfig({
  base: "/Game/",
  build: {
    outDir: "dist",
    sourcemap: false
  }
});