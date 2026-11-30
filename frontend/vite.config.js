import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const oauthProxy = { target: "http://localhost:8080", changeOrigin: true };

export default defineConfig({
  plugins: [react()],

  server: {
    host: "0.0.0.0",
    allowedHosts: [".trycloudflare.com"],
    proxy: {
      "/oauth2/authorization/": oauthProxy,
      "/api": {
        target: "http://localhost:8080",
        changeOrigin: true,
      },
      "/ws": {
        target: "http://localhost:8080",
        ws: true,
      },
    },
  },

  preview: {
    allowedHosts: [".trycloudflare.com"],
    proxy: {
      "/oauth2/authorization/": oauthProxy,
      "/api": {
        target: "http://localhost:8080",
        changeOrigin: true,
      },
      "/ws": {
        target: "http://localhost:8080",
        ws: true,
      },
    },
  },
});
