import { defineConfig } from "vite";

// A host that serves the site from a subpath passes it in BASE_PATH (see deploy.yml).
const base = `${(process.env.BASE_PATH ?? "").replace(/\/+$/, "")}/`;

export default defineConfig({
  base,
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
