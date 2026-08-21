import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Default es 1MB — muy poco para subir fotos de jugadores. La propia acción
    // (resolvePhotoUrl en src/lib/actions/players.ts) ya limita a 5MB; este techo
    // solo necesita ser un poco mayor para que la request llegue a correrla.
    serverActions: {
      bodySizeLimit: "6mb",
    },
  },
};

export default nextConfig;
