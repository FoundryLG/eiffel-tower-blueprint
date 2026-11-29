import { defineConfig } from "vite";

export default defineConfig({
  build: {
    // three.js is one large chunk, loaded after the interface.
    chunkSizeWarningLimit: 700,
  },
  server: {
    host: "127.0.0.1",
    port: 43123,
    strictPort: true,
  },
  preview: {
    host: "127.0.0.1",
    port: 43123,
    strictPort: true,
  },
});
