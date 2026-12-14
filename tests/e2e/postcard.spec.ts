import { expect, test, type Page } from '@playwright/test';

const EXAMPLE = 'Greetings from Cyprus!\nNicosia → Troodos → Paphos\n🏙️⛰️🏛️\n3 stops, 0 regrets.';

test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

async function addStops(page: Page, names: string[]) {
  for (const name of names) {
    await page.getByRole('button', { name: `Add ${name} to My Trip` }).click();
  }
}

const clipboard = (page: Page) =>
  // Windows clipboards use CRLF line endings.
  page.evaluate(async () => (await navigator.clipboard.readText()).replace(/\r\n/g, '\n'));

const heading = (page: Page) => page.getByRole('heading', { name: 'Greetings from Cyprus!' });

test('write and copy a postcard without any network request', async ({ page }) => {
  await page.goto('/');
  await addStops(page, ['Nicosia', 'Troodos', 'Paphos']);
  const requests: string[] = [];
  page.on('request', (request) => requests.push(request.url()));

  await page.getByRole('button', { name: 'Write my postcard' }).click();
  await expect(heading(page)).toBeVisible();
  await page.getByRole('button', { name: 'Copy postcard' }).click();

  await expect(page.getByRole('status')).toHaveText('Postcard copied.');
  expect(await clipboard(page)).toBe(EXAMPLE);
  expect(requests).toEqual([]);
});

test('reports a failed copy', async ({ page }) => {
  await page.addInitScript(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error('denied'));
  });
  await page.goto('/');
  await addStops(page, ['Paphos']);

  await page.getByRole('button', { name: 'Write my postcard' }).click();
  await page.getByRole('button', { name: 'Copy postcard' }).click();

  await expect(page.getByRole('status')).toHaveText("Couldn't copy. Select the text and copy it yourself.");
});

test('a reload closes the postcard and keeps the trip', async ({ page }) => {
  await page.goto('/');
  await addStops(page, ['Paphos']);
  await page.getByRole('button', { name: 'Write my postcard' }).click();
  await expect(heading(page)).toBeVisible();

  await page.reload();

  await expect(page.getByRole('button', { name: 'Write my postcard' })).toBeVisible();
  await expect(heading(page)).toHaveCount(0);
  await expect(page.getByRole('region', { name: 'My Trip' }).getByRole('listitem')).toContainText(['Paphos']);
});

test('open and copy the postcard with the keyboard only', async ({ page }) => {
  await page.goto('/');
  await addStops(page, ['Nicosia', 'Troodos', 'Paphos']);

  await page.getByRole('button', { name: 'Write my postcard' }).focus();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Copy postcard' })).toBeFocused();
  await page.keyboard.press('Space');

  await expect(page.getByRole('status')).toHaveText('Postcard copied.');
  expect(await clipboard(page)).toBe(EXAMPLE);
});

test.describe('at 320 CSS pixels wide', () => {
  test.use({ viewport: { width: 320, height: 640 } });

  test('a six-stop postcard fits and can be copied', async ({ page }) => {
    await page.goto('/');
    await addStops(page, ['Nicosia', 'Larnaca', 'Limassol', 'Paphos', 'Troodos', 'Ayia Napa']);

    await page.getByRole('button', { name: 'Write my postcard' }).click();
    await page.getByRole('button', { name: 'Copy postcard' }).click();

    await expect(page.getByRole('status')).toHaveText('Postcard copied.');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  });
});
