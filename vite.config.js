import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(({ mode }) => {
  // Vite loads .env files after resolving the config unless loadEnv is used here.
  const env = loadEnv(mode, process.cwd(), "");
  const tunnelAllowedHosts = (env.VITE_ALLOWED_HOST || process.env.VITE_ALLOWED_HOST || "")
    .split(",")
    .map((host) => host.trim())
    .filter(Boolean);

  return {
    plugins: [
      react(),
      tailwindcss(),
    ],

    server: {
      ...(tunnelAllowedHosts.length > 0
        ? { allowedHosts: tunnelAllowedHosts }
        : {}),
      proxy: {
        "/api": {
          target: "http://localhost:5000",
          changeOrigin: true,
        },
      },
    },
  };
});
