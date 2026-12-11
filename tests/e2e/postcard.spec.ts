import { expect, test, type Page } from '@playwright/test';

// Each Playwright test gets a fresh browser context, so localStorage starts empty.

const EXAMPLE = ['Greetings from Cyprus!', 'Nicosia → Troodos → Paphos', '🏙️⛰️🏛️', '3 stops, 0 regrets.'];

function postcard(page: Page) {
  return page.getByRole('region', { name: 'Greetings from Cyprus!' });
}

async function expectPostcard(page: Page, lines: string[]) {
  const shown = postcard(page).locator('.postcard__line');
  await expect(shown).toHaveText(lines);
}

/**
 * Records each text the app writes to the clipboard, then passes it on to the real clipboard.
 * Parallel tests share the system clipboard (and Windows turns \n into \r\n there), so tests
 * check what the app wrote rather than reading it back.
 */
async function recordClipboard(page: Page) {
  await page.addInitScript(() => {
    const copied: string[] = [];
    Object.assign(window, { copied });
    const writeText = navigator.clipboard.writeText.bind(navigator.clipboard);
    navigator.clipboard.writeText = (text: string) => {
      copied.push(text);
      return writeText(text);
    };
  });
}

function lastCopied(page: Page) {
  return page.evaluate(() => (window as unknown as { copied: string[] }).copied.at(-1));
}

async function addStops(page: Page, names: string[]) {
  for (const name of names) {
    await page.getByRole('button', { name: `Add ${name} to My Trip` }).click();
  }
}

test.describe('with clipboard access', () => {
  test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

  test('write the example postcard, keep it up to date and copy it', async ({ page }) => {
    await recordClipboard(page);
    await page.goto('/');
    await expect(page.getByRole('button', { name: 'Write my postcard' })).toHaveCount(0);

    await addStops(page, ['Nicosia', 'Troodos', 'Paphos']);
    await page.getByRole('button', { name: 'Write my postcard' }).click();
    await expect(postcard(page).getByRole('heading', { name: 'Greetings from Cyprus!' })).toBeVisible();
    await expectPostcard(page, EXAMPLE);

    await page.getByRole('button', { name: 'Copy postcard' }).click();
    await expect(page.getByRole('status')).toHaveText('Postcard copied.');
    expect(await lastCopied(page)).toBe(EXAMPLE.join('\n'));

    await page.getByRole('button', { name: 'Move Paphos up' }).click();
    await expectPostcard(page, ['Greetings from Cyprus!', 'Nicosia → Paphos → Troodos', '🏙️🏛️⛰️', '3 stops, 0 regrets.']);

    for (const name of ['Nicosia', 'Paphos']) {
      await page.getByRole('button', { name: `Remove ${name} from My Trip` }).click();
    }
    await expectPostcard(page, ['Greetings from Cyprus!', 'Troodos', '⛰️', '1 stop, 0 regrets.']);

    await page.getByRole('button', { name: 'Remove Troodos from My Trip' }).click();
    await expect(postcard(page)).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Write my postcard' })).toHaveCount(0);
  });

  test('the postcard can be opened and copied with the keyboard only', async ({ page }) => {
    await recordClipboard(page);
    await page.goto('/');
    await page.getByRole('button', { name: 'Add Limassol to My Trip' }).focus();
    await page.keyboard.press('Enter');

    await page.getByRole('button', { name: 'Write my postcard' }).focus();
    await page.keyboard.press('Enter');
    await expect(postcard(page).getByRole('heading', { name: 'Greetings from Cyprus!' })).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'Copy postcard' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('status')).toHaveText('Postcard copied.');
    expect(await lastCopied(page)).toBe(
      ['Greetings from Cyprus!', 'Limassol', '⛵', '1 stop, 0 regrets.'].join('\n'),
    );
  });
});

test('reports a failed copy', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: () => Promise.reject(new Error('denied')) },
    });
  });
  await page.goto('/');
  await addStops(page, ['Paphos']);
  await page.getByRole('button', { name: 'Write my postcard' }).click();
  await page.getByRole('button', { name: 'Copy postcard' }).click();
  await expect(page.getByRole('status')).toHaveText("Couldn't copy. Select the text and copy it yourself.");
});

test('a reload closes the postcard and keeps the trip', async ({ page }) => {
  await page.goto('/');
  await addStops(page, ['Nicosia', 'Troodos', 'Paphos']);
  await page.getByRole('button', { name: 'Write my postcard' }).click();
  await expect(postcard(page)).toBeVisible();

  await page.reload();

  await expect(postcard(page)).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Write my postcard' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'My Trip' }).getByText('3 stops')).toBeVisible();
});

test.describe('at 320 CSS pixels wide', () => {
  test.use({ viewport: { width: 320, height: 640 }, permissions: ['clipboard-read', 'clipboard-write'] });

  test('a six-stop postcard fits and can be opened and copied', async ({ page }) => {
    await page.goto('/');
    await addStops(page, ['Nicosia', 'Larnaca', 'Limassol', 'Paphos', 'Troodos', 'Ayia Napa']);

    const write = page.getByRole('button', { name: 'Write my postcard' });
    await write.scrollIntoViewIfNeeded();
    await write.click();
    await expect(postcard(page)).toBeVisible();

    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollWidth).toBeLessThanOrEqual(320);

    const copy = page.getByRole('button', { name: 'Copy postcard' });
    await copy.scrollIntoViewIfNeeded();
    await expect(copy).toBeInViewport();
    await copy.click();
    await expect(page.getByRole('status')).toHaveText('Postcard copied.');
  });
});
