import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import wails from "@wailsio/runtime/plugins/vite";
import path from "path"

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // Without the key the app would build fine but open as a blank page.
  if (!loadEnv(mode, __dirname, "FIREBASE_API_KEY").FIREBASE_API_KEY) {
    throw new Error("FIREBASE_API_KEY is not set. Add it to frontend/.env (see .env.example) or to your host's environment variables.");
  }

  return {
    // Everything matched here ends up in the public bundle, so name the key in full
    // instead of allowing every FIREBASE_ variable.
    envPrefix: ["VITE_", "FIREBASE_API_KEY"],
    server: {
      host: "127.0.0.1",
      port: Number(process.env.WAILS_VITE_PORT) || 9245,
      strictPort: true,
    },
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src")
      }
    },
    plugins: [react(), wails("./bindings")],
  };
});
