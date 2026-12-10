/// <reference types="vitest/config" />
import { getViteConfig } from "astro/config";
import { svelte } from "@sveltejs/vite-plugin-svelte";

export default getViteConfig({
  plugins: [svelte()],
  test: {
    environment: "jsdom",
    /* Unit tests live under src/ (colocated); e2e lives under tests/ (Playwright). */
    include: ["src/**/*.{test,spec}.{js,ts}"],
    /* These projects have no unit tests yet — keep `pnpm test` green until they do. */
    passWithNoTests: true,
  },
});
