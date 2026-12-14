import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import App from '../../src/App';
import { TRIP_STORAGE_KEY } from '../../src/lib/storage';

const COPIED = 'Postcard copied.';
const FAILED = "Couldn't copy. Select the text and copy it yourself.";

function setup(savedTrip: string[] = []) {
  localStorage.setItem(TRIP_STORAGE_KEY, JSON.stringify(savedTrip));
  // userEvent.setup() provides an in-memory clipboard.
  const user = userEvent.setup();
  const view = render(<App />);
  return { user, ...view };
}

const writeButton = () => screen.queryByRole('button', { name: 'Write my postcard' });
const heading = () => screen.queryByRole('heading', { name: 'Greetings from Cyprus!' });

/** The postcard's lines, without the Copy button. */
function postcardLines() {
  const postcard = heading()?.parentElement;
  return [...(postcard?.querySelectorAll('h3, p') ?? [])].map((line) => line.textContent);
}

async function openPostcard(savedTrip: string[]) {
  const context = setup(savedTrip);
  await context.user.click(writeButton()!);
  return context;
}

describe('Trip postcard', () => {
  it('offers the postcard only when the trip has a stop', async () => {
    const { user } = setup();
    expect(writeButton()).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Add Paphos to My Trip' }));

    expect(screen.getByRole('region', { name: 'My Trip' })).toContainElement(writeButton());
    expect(heading()).not.toBeInTheDocument();
  });

  it('shows the example postcard, hiding the emoji line from screen readers', async () => {
    await openPostcard(['nicosia', 'troodos', 'paphos']);

    expect(postcardLines()).toEqual([
      'Greetings from Cyprus!',
      'Nicosia → Troodos → Paphos',
      '🏙️⛰️🏛️',
      '3 stops, 0 regrets.',
    ]);
    expect(screen.getByText('🏙️⛰️🏛️')).toHaveAttribute('aria-hidden', 'true');
  });

  it('says 1 stop for a one-stop trip', async () => {
    await openPostcard(['paphos']);
    expect(screen.getByText('1 stop, 0 regrets.')).toBeInTheDocument();
  });

  it('opens and closes from the same button', async () => {
    const { user } = await openPostcard(['paphos']);
    expect(writeButton()).toHaveAttribute('aria-expanded', 'true');

    await user.click(writeButton()!);

    expect(writeButton()).toHaveAttribute('aria-expanded', 'false');
    expect(heading()).not.toBeInTheDocument();
  });

  it('follows the trip as stops are added, reordered and removed', async () => {
    const { user } = await openPostcard(['nicosia']);

    await user.click(screen.getByRole('button', { name: 'Add Paphos to My Trip' }));
    expect(postcardLines()).toEqual(['Greetings from Cyprus!', 'Nicosia → Paphos', '🏙️🏛️', '2 stops, 0 regrets.']);

    await user.click(screen.getByRole('button', { name: 'Move Paphos up' }));
    expect(postcardLines()).toContain('Paphos → Nicosia');

    await user.click(screen.getByRole('button', { name: 'Remove Paphos from My Trip' }));
    expect(postcardLines()).toContain('Nicosia');
    expect(postcardLines()).toContain('1 stop, 0 regrets.');
  });

  it('closes when the last stop is removed, and stays closed', async () => {
    const { user } = await openPostcard(['paphos']);

    await user.click(screen.getByRole('button', { name: 'Remove Paphos from My Trip' }));
    expect(heading()).not.toBeInTheDocument();
    expect(writeButton()).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Add Paphos to My Trip' }));
    expect(writeButton()).toHaveAttribute('aria-expanded', 'false');
    expect(heading()).not.toBeInTheDocument();
  });

  it('closes when the trip is reset', async () => {
    const { user } = await openPostcard(['paphos', 'nicosia']);

    await user.click(screen.getByRole('button', { name: 'Reset trip' }));
    await user.click(screen.getByRole('button', { name: 'Yes, reset trip' }));

    expect(heading()).not.toBeInTheDocument();
  });

  it('copies the postcard text and says so', async () => {
    const { user } = await openPostcard(['nicosia', 'troodos', 'paphos']);

    await user.click(screen.getByRole('button', { name: 'Copy postcard' }));

    expect(await screen.findByText(COPIED)).toHaveAttribute('role', 'status');
    expect(await navigator.clipboard.readText()).toBe(
      'Greetings from Cyprus!\nNicosia → Troodos → Paphos\n🏙️⛰️🏛️\n3 stops, 0 regrets.',
    );
  });

  it('says so when copying fails', async () => {
    const { user } = await openPostcard(['paphos']);
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValueOnce(new Error('denied'));

    await user.click(screen.getByRole('button', { name: 'Copy postcard' }));

    expect(await screen.findByText(FAILED)).toHaveAttribute('role', 'status');
  });

  it('empties the live region first, so a second copy is announced again', async () => {
    const { user } = await openPostcard(['paphos']);
    const copy = screen.getByRole('button', { name: 'Copy postcard' });
    await user.click(copy);
    await screen.findByText(COPIED);

    await user.click(copy);

    expect(screen.getByRole('status')).toBeEmptyDOMElement();
    expect(await screen.findByText(COPIED)).toBeInTheDocument();
  });

  it('is not saved between visits', async () => {
    const { unmount } = await openPostcard(['paphos']);
    unmount();

    render(<App />);

    expect(writeButton()).toHaveAttribute('aria-expanded', 'false');
    expect(heading()).not.toBeInTheDocument();
    expect(Object.keys(localStorage)).toEqual([TRIP_STORAGE_KEY]);
  });
});
