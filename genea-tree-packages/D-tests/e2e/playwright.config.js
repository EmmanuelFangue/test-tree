// Playwright config placeholder
// playwright.config.js - basic config for demo server at default port
const { devices } = require('@playwright/test');

module.exports = {
  testDir: __dirname,
  timeout: 30 * 1000,
  expect: { timeout: 5000 },
  reporter: [ ['list'] ],
  use: {
    headless: true,
    viewport: { width: 1280, height: 800 },
    ignoreHTTPSErrors: true,
  },
  webServer: {
    command: 'npx http-server ../../A-d3/src -p 5173 -c-1',
    port: 5173,
    timeout: 120 * 1000,
    reuseExistingServer: true
  }
};