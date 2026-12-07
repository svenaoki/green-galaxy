// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

// https://astro.build/config
export default defineConfig({
  site: "https://svenaoki.github.io",
  base: "/green-galaxy",
  integrations: [sitemap()],
});
