import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // Fixed port: FRONTEND_URL (Stripe redirects) points here. Fail instead of
    // silently moving to 5174 when another copy is already running.
    port: 5173,
    strictPort: true,
  },
});
