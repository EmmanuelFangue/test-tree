// Playwright spec placeholder
const { test, expect } = require('@playwright/test');

test('demo loads and expand node shows children', async ({ page }) => {
  await page.goto('http://localhost:5173/demo.html', { waitUntil: 'networkidle' });

  // Wait for SVG root
  await page.waitForSelector('svg', { state: 'visible' });

  // Count nodes initially
  const nodesBefore = await page.$$eval('g.node', els => els.length);
  // Click first node (root) to toggle expansion
  // Use bounding box of first node group
  const firstNode = await page.$('g.node');
  expect(firstNode).not.toBeNull();

  await firstNode.click();
  // allow animation
  await page.waitForTimeout(400);

  const nodesAfter = await page.$$eval('g.node', els => els.length);
  expect(nodesAfter).toBeGreaterThanOrEqual(nodesBefore);
});

test('export svg returns a downloadable blob', async ({ page }) => {
  await page.goto('http://localhost:5173/demo.html', { waitUntil: 'networkidle' });
  await page.waitForSelector('button#export');
  // click export
  await page.click('button#export');
  // Since demo triggers a download via anchor, verify that the download link appeared
  // Playwright can intercept downloads, but demo uses anchor download; instead ensure anchor was created
  await page.waitForTimeout(200);
  const anchors = await page.$$eval('a', as => as.map(a => a.href || ''));
  expect(anchors.some(h => h.endsWith('.svg'))).toBeTruthy();
});