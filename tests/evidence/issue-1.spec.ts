import { expect, test } from './fixtures';

// Walkthrough for issue #1: Trip postcard. Records evidence; the real tests live in
// tests/unit/postcard.test.ts, tests/component/Postcard.test.tsx and tests/e2e/postcard.spec.ts.

test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

test('write, update and copy a trip postcard', async ({ page, shot, caption, highlight }) => {
  await page.goto('/');
  const trip = page.getByRole('region', { name: 'My Trip' });
  const postcard = page.getByRole('region', { name: 'Greetings from Cyprus!' });

  await caption('Criterion 1: an empty trip has no Write my postcard button');
  await highlight(trip);
  await expect(page.getByRole('button', { name: 'Write my postcard' })).toHaveCount(0);
  await shot('1-empty-trip-no-button');

  for (const name of ['Nicosia', 'Troodos', 'Paphos']) {
    await page.getByRole('button', { name: `Add ${name} to My Trip` }).click();
  }
  const write = page.getByRole('button', { name: 'Write my postcard' });
  await caption('Criterion 1: with stops, the button appears in My Trip');
  await highlight(write);
  await shot('1-button-appears');

  await write.click();
  await expect(postcard).toBeVisible();
  await caption('Criterion 2: the example postcard, line by line');
  await highlight(postcard);
  await shot('2-example-postcard');

  const copy = page.getByRole('button', { name: 'Copy postcard' });
  await copy.click();
  await expect(page.getByRole('status')).toHaveText('Postcard copied.');
  await caption('Criterion 4: Copy postcard announces "Postcard copied."');
  await highlight(page.getByRole('status'));
  await shot('4-postcard-copied');

  await page.getByRole('button', { name: 'Move Paphos up' }).click();
  await page.getByRole('button', { name: 'Remove Nicosia from My Trip' }).click();
  await page.getByRole('button', { name: 'Remove Paphos from My Trip' }).click();
  await expect(postcard.getByText('1 stop, 0 regrets.')).toBeVisible();
  await caption('Criteria 2 and 3: reordered and removed stops update it; one stop reads "1 stop"');
  await highlight(postcard);
  await shot('3-updated-one-stop');

  await page.reload();
  await expect(trip.getByText('1 stop')).toBeVisible();
  await caption('Criterion 5: after a reload the postcard is closed and the trip is still there');
  await highlight(trip);
  await shot('5-after-reload');

  await page.getByRole('button', { name: 'Write my postcard' }).click();
  await page.getByRole('button', { name: 'Remove Troodos from My Trip' }).click();
  await expect(postcard).toHaveCount(0);
  await caption('Criterion 3: an empty trip closes the postcard');
  await highlight(trip);
  await shot('3-empty-trip-closes');

  for (const name of ['Nicosia', 'Larnaca', 'Limassol', 'Paphos', 'Troodos', 'Ayia Napa']) {
    await page.getByRole('button', { name: `Add ${name} to My Trip` }).click();
  }
  await page.getByRole('button', { name: 'Write my postcard' }).click();
  await expect(postcard).toBeVisible();
  await caption('Edge case: all six destinations wrap instead of overflowing');
  await highlight(postcard);
  await shot('6-six-stops');
});
