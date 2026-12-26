import { resolve } from "node:path";

const hexoliumDirectory = resolve(process.env.HEXOLIUM_DIRECTORY ?? "../Hexolium");

export default defineNuxtConfig({
  compatibilityDate: "2026-12-01",
  devtools: { enabled: false },
  telemetry: false,
  css: ["@fontsource-variable/archivo/wdth.css", "~/assets/styles/main.scss"],
  app: {
    head: {
      htmlAttrs: { lang: "en" },
      meta: [
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        { name: "theme-color", content: "#060809" },
      ],
      link: [{ rel: "icon", type: "image/png", href: "/icon.png" }],
    },
  },
  runtimeConfig: {
    nucleusUrl: "http://127.0.0.1:8080",
    githubRepository: "CheatersUnited/Hexolium",
    public: { siteUrl: "http://127.0.0.1:3000" },
  },
  routeRules: {
    "/**": {
      headers: {
        "Content-Security-Policy": "frame-ancestors 'none'; base-uri 'self'; object-src 'none'",
        "Referrer-Policy": "strict-origin-when-cross-origin",
        "X-Content-Type-Options": "nosniff",
      },
    },
    "/review": { ssr: false, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } },
  },
  nitro: { serverAssets: [{ baseName: "cheats", dir: resolve(hexoliumDirectory, "cheats") }] },
  typescript: { strict: true },
});
