import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/auth": "http://localhost:8080",
      "/employees": "http://localhost:8080",
      "/departments": "http://localhost:8080",
      "/positions": "http://localhost:8080",
      "/hr": "http://localhost:8080",
      "/api": "http://localhost:8080",
      "/public": "http://localhost:8080",
    },
  },
});
