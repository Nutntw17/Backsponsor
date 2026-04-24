import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const api = process.env.VITE_PROXY_TARGET || "http://127.0.0.1:3001";

export default defineConfig({
  plugins: [react()],
  base: "/admin/",
  server: {
    port: 5173,
    proxy: {
      "/auth": { target: api, changeOrigin: true },
      "/events": { target: api, changeOrigin: true },
      "/registrations": { target: api, changeOrigin: true },
      "/replies": { target: api, changeOrigin: true },
      "/site": { target: api, changeOrigin: true },
      "/upload": { target: api, changeOrigin: true },
      "/health": { target: api, changeOrigin: true },
      "/docs": { target: api, changeOrigin: true },
    },
  },
});
