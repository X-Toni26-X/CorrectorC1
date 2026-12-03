import type { NextConfig } from "next";

// Decisión: no se activa `cacheComponents`. Casi todas las páginas dependen de la
// sesión del usuario, así que se renderizan dinámicamente (modelo clásico).
const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  poweredByHeader: false,
};

export default nextConfig;
