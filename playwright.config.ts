
import {
  defineConfig,
} from "@playwright/test";

import {
  mkdirSync,
} from "node:fs";

import {
  dirname,
  resolve,
} from "node:path";


const uiBaseUrl =
  process.env.UI_BASE_URL ||
  process.env.BASE_URL ||
  `http://127.0.0.1:${process.env.PORT || "5173"}`;


const reportPath =
  process.env.PLAYWRIGHT_JSON_OUTPUT_FILE ||
  "test-results/playwright-report.json";


// Ensure the JSON report's parent directory exists.
mkdirSync(
  dirname(resolve(reportPath)),
  { recursive: true }
);


export default defineConfig({

  testDir: "./tests/e2e",

  fullyParallel: false,

  workers: 1,

  retries: 0,

  timeout: 30000,

  expect: {
    timeout: 7000,
  },


  reporter: [
    ["list"],

    [
      "json",
      {
        outputFile: reportPath,
      },
    ],
  ],


  outputDir: "test-results/artifacts",


  use: {

    baseURL: uiBaseUrl,

    browserName: "chromium",

    headless: true,

    trace: "retain-on-failure",

    screenshot: "only-on-failure",

    video: "retain-on-failure",

  },


  // Deliberately no webServer configuration.
  // The evaluator starts the UI and API before tests.

});
