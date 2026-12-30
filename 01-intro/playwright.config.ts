import { defineConfig } from "@playwright/test";
const live = process.env.LIVE;
export default defineConfig({
  testDir: "tests",
  workers: 1,
  timeout: 60000,
  expect: { timeout: 20000 },
  outputDir: "test-results/startup-validation/" + (live ? "live" : "local"),
  use: {
    channel: "chrome",
    baseURL: live
      ? "https://creative-experiences-intro.onrender.com"
      : "http://127.0.0.1:4246",
    trace: "on",
    screenshot: "on",
  },
  projects: [
    { name: "desktop", use: { viewport: { width: 1440, height: 900 } } },
    {
      name: "mobile",
      use: {
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
        deviceScaleFactor: 2,
      },
    },
  ],
  webServer: live
    ? undefined
    : {
        command: "npm run preview -- --host 127.0.0.1 --port 4246",
        url: "http://127.0.0.1:4246",
        reuseExistingServer: true,
      },
});
