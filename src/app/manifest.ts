// src/app/manifest.ts

import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
    return {
        name: "LHP Radio Manager",
        short_name: "LHP Radio",
        description:
            "Gerenciamento seguro de playlists, músicas e AutoDJ.",

        start_url: "/dashboard",
        display: "standalone",

        background_color: "#070b10",
        theme_color: "#f5b301",

        orientation: "any",

        icons: [
            {
                src: "/icons/icon-192.png",
                sizes: "192x192",
                type: "image/png",
            },
            {
                src: "/icons/icon-512.png",
                sizes: "512x512",
                type: "image/png",
            },
            {
                src: "/icons/maskable-512.png",
                sizes: "512x512",
                type: "image/png",
                purpose: "maskable",
            },
        ],
    };
}