import { defineConfig, devices } from '@playwright/test';

/**
 * Port for the dev server under test. Defaults to the port reserved for
 * this project in testing/projects.json; override with TEST_PORT.
 */
const PORT = Number(process.env.TEST_PORT ?? '3107');

export default defineConfig({
  testDir: './tests',
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* Opt out of parallel tests on CI. */
  workers: process.env.CI ? 1 : undefined,
  /* Reporter: list for console visibility, html for post-mortem (open: 'never' in containers). */
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: 'on-first-retry',
  },

  /*
   * All three browsers are declared for parity with CI, but the local
   * frontend-tests image ships chromium only; testing/run.sh appends
   * --project=chromium (or use --all-browsers where the browsers exist).
   */
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],

  /*
   * Run the dev server before the tests. `astro dev` is called directly
   * instead of the package "dev" script: some of those scripts pass
   * --background (Astro's AI-agent mode), which detaches the server from
   * the foreground and breaks Playwright's server lifecycle management.
   *
   * The rm -f handles a stale .astro/dev.json lock left behind when a
   * previous container run was killed: astro writes that lock even for
   * foreground runs when ASTRO_DEV_BACKGROUND=0, and it stores a raw PID
   * that is meaningless across container PID namespaces — a fresh
   * container may see that PID as "alive" and refuse to start.
   */
  webServer: {
    command: `rm -f .astro/dev.json && npx --no-install astro dev --port ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    // Astro 7 auto-backgrounds `astro dev` when it detects an AI coding agent.
    // Force foreground so Playwright owns the server process lifecycle.
    env: { ASTRO_DEV_BACKGROUND: '0' },
  },
});
