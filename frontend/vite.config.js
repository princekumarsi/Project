import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: '0.0.0.0',  // ✅ Add this - allows external connections
    port: 3000,       // ✅ Add explicit port
    allowedHosts: ['resumaze.zsapiens.com', 'localhost'],
    hmr: {
      clientPort: 3000,  // ✅ Important for WebSocket connections from external devices
    }
  },
  // Remove the contentSecurityPolicy - it's not valid in Vite config
  // CSP should be set in your Flask backend or HTML meta tags
});