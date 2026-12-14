import { expect, test } from './fixtures';

// Walkthrough for issue #1: the trip postcard.

test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

test('write, update and copy a trip postcard', async ({ page, shot, caption, highlight }) => {
  const trip = page.getByRole('region', { name: 'My Trip' });
  const write = page.getByRole('button', { name: 'Write my postcard' });
  const copy = page.getByRole('button', { name: 'Copy postcard' });
  const heading = page.getByRole('heading', { name: 'Greetings from Cyprus!' });
  const status = page.getByRole('status');
  const add = async (name: string) => page.getByRole('button', { name: `Add ${name} to My Trip` }).click();

  await page.goto('/');
  await expect(write).toHaveCount(0);
  await caption('1: an empty trip has no postcard button');
  await shot('1-empty-trip');

  for (const name of ['Nicosia', 'Troodos', 'Paphos']) await add(name);
  await caption('1: with stops, the button appears in My Trip');
  await highlight(write);
  await shot('1-button');

  await write.click();
  await expect(heading).toBeVisible();
  await caption('2: the postcard for Nicosia, Troodos, Paphos');
  await highlight(heading.locator('..'));
  await shot('2-postcard');

  await highlight(copy);
  await copy.click();
  await expect(status).toHaveText('Postcard copied.');
  await caption('4: copied, and announced in the status message');
  await highlight(status);
  await shot('4-copied');

  await page.getByRole('button', { name: 'Move Paphos up' }).click();
  await caption('3: reordering updates the open postcard');
  await highlight(heading.locator('..'));
  await shot('3-reordered');

  for (const name of ['Larnaca', 'Limassol', 'Ayia Napa']) await add(name);
  await caption('3 and 6: all six stops, wrapped without overflowing');
  await highlight(heading.locator('..'));
  await shot('6-six-stops');

  await page.reload();
  await expect(write).toBeVisible();
  await expect(heading).toHaveCount(0);
  await caption('5: after a reload the postcard is closed and the trip is still there');
  await highlight(trip);
  await shot('5-after-reload');

  await page.evaluate(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error('denied'));
  });
  await write.focus();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  await expect(copy).toBeFocused();
  await caption('6: opened by keyboard, with focus on Copy postcard');
  await shot('6-keyboard-focus');
  await page.keyboard.press('Enter');
  await expect(status).toHaveText("Couldn't copy. Select the text and copy it yourself.");
  await caption('4: copying failed, and the status message says what to do');
  await highlight(status);
  await shot('4-copy-failed');

  for (const name of ['Nicosia', 'Troodos', 'Paphos', 'Larnaca', 'Limassol', 'Ayia Napa']) {
    await page.getByRole('button', { name: `Remove ${name} from My Trip` }).click();
  }
  await expect(heading).toHaveCount(0);
  await caption('3: emptying the trip closes the postcard');
  await highlight(trip);
  await shot('3-emptied');
});
