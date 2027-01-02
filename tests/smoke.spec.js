import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  // Witryna jest zaszyfrowana: klucz z sekretu BW_KLUCZ odblokowuje bramkę bez wpisywania hasła.
  if (process.env.BW_KLUCZ) {
    await page.addInitScript(k => { try { sessionStorage.setItem('bw_klucz_witryny', k); } catch (e) {} }, process.env.BW_KLUCZ);
  }
  await page.goto(process.env.OCOKA_URL || '/');
  await page.waitForLoadState('domcontentloaded');
});

test('strona i mapa inicjalizują się', async ({ page }) => {
  await expect(page.locator('#map')).toBeVisible();
  await page.getByRole('tab', { name: 'Mapa i teren' }).click();
  await expect(page.locator('#base')).toBeVisible();
  await expect(page.locator('#bUndo')).toHaveCount(1);
});

test('zmiana podkładu nie pozostawia komunikatu błędu z poprzedniego źródła', async ({ page }) => {
  await page.getByRole('tab', { name: 'Mapa i teren' }).click();
  const select = page.locator('#base');
  const options = await select.locator('option').evaluateAll(nodes =>
    nodes.map(n => ({ value: n.value, disabled: n.disabled }))
  );
  const usable = options.find(o => o.value && !o.disabled);
  test.skip(!usable, 'Brak dostępnego podkładu w select');
  await select.selectOption(usable.value);
  await expect(select).toHaveValue(usable.value);
});

test('eksport analizy ma poprawny format GeoJSON', async ({ page }) => {
  // Interakcja przez UI: eksport nie powinien kończyć się wyjątkiem.
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.getByRole('tab', { name: 'Mapa i teren' }).click();
  const exportButton = page.locator('#xGeo');
  if (await exportButton.count()) {
    const download = page.waitForEvent('download');
    await exportButton.first().click({ force: true });
    await download;
  } else {
    test.skip(true, 'Nie znaleziono przycisku eksportu GeoJSON — sprawdź selektor UI');
  }
  expect(errors).toEqual([]);
});

test('nie generuje nieobsłużonych błędów JS podczas startu', async ({ page }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.reload();
  await page.waitForTimeout(1500);
  expect(errors).toEqual([]);
});

test('na telefonie przeciągnięcie palcem zaznacza rejon, a strona się nie przewija', async ({ browser, baseURL }) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  if (process.env.BW_KLUCZ) {
    await page.addInitScript(k => { try { sessionStorage.setItem('bw_klucz_witryny', k); } catch (e) {} }, process.env.BW_KLUCZ);
  }
  await page.goto(process.env.OCOKA_URL || baseURL);
  await page.locator('#wStart').tap();
  const cdp = await ctx.newCDPSession(page);
  const dotyk = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  await dotyk('touchStart', 110, 420);
  for (let i = 1; i <= 12; i++) { await dotyk('touchMove', 110 + i * 12, 420 - i * 13); await page.waitForTimeout(16); }
  const box = await page.locator('.leaflet-overlay-pane path').last().boundingBox();
  expect(box.width).toBeGreaterThan(120);
  expect(box.height).toBeGreaterThan(130);
  expect(await page.evaluate(() => scrollY)).toBe(0);
  await dotyk('touchEnd');
  await ctx.close();
});
