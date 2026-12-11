import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import App from '../../src/App';
import { TRIP_STORAGE_KEY } from '../../src/lib/storage';

const EXAMPLE = ['Greetings from Cyprus!', 'Nicosia → Troodos → Paphos', '🏙️⛰️🏛️', '3 stops, 0 regrets.'];

function setup(savedTrip?: string[]) {
  if (savedTrip) localStorage.setItem(TRIP_STORAGE_KEY, JSON.stringify(savedTrip));
  // userEvent.setup() installs a working clipboard stub on navigator.clipboard.
  const user = userEvent.setup();
  render(<App />);
  return { user };
}

function tripRegion() {
  return screen.getByRole('region', { name: 'My Trip' });
}

function postcard() {
  return screen.getByRole('region', { name: 'Greetings from Cyprus!' });
}

function postcardLines() {
  return Array.from(postcard().querySelectorAll('.postcard__line')).map((line) => line.textContent);
}

describe('Trip postcard', () => {
  it('offers Write my postcard only when the trip has a stop', async () => {
    const { user } = setup();
    expect(screen.queryByRole('button', { name: 'Write my postcard' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Add Paphos to My Trip' }));
    expect(within(tripRegion()).getByRole('button', { name: 'Write my postcard' })).toBeInTheDocument();
  });

  it('shows the example postcard line by line, with a heading', async () => {
    const { user } = setup(['nicosia', 'troodos', 'paphos']);
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));

    expect(within(tripRegion()).getByRole('heading', { level: 3, name: 'Greetings from Cyprus!' })).toHaveFocus();
    expect(postcardLines()).toEqual(EXAMPLE);
  });

  it('uses "1 stop, 0 regrets." for a one-stop trip', async () => {
    const { user } = setup(['limassol']);
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));
    expect(postcardLines()).toEqual(['Greetings from Cyprus!', 'Limassol', '⛵', '1 stop, 0 regrets.']);
  });

  it('updates straight away when stops are added, removed or reordered', async () => {
    const { user } = setup(['nicosia', 'troodos']);
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));

    await user.click(screen.getByRole('button', { name: 'Add Paphos to My Trip' }));
    expect(postcardLines()).toEqual(EXAMPLE);

    await user.click(screen.getByRole('button', { name: 'Move Paphos up' }));
    expect(postcardLines()).toEqual([
      'Greetings from Cyprus!',
      'Nicosia → Paphos → Troodos',
      '🏙️🏛️⛰️',
      '3 stops, 0 regrets.',
    ]);

    await user.click(screen.getByRole('button', { name: 'Remove Nicosia from My Trip' }));
    expect(postcardLines()).toEqual(['Greetings from Cyprus!', 'Paphos → Troodos', '🏛️⛰️', '2 stops, 0 regrets.']);
  });

  it('closes when the trip becomes empty and stays closed when a stop is added again', async () => {
    const { user } = setup(['paphos']);
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));

    await user.click(screen.getByRole('button', { name: 'Remove Paphos from My Trip' }));
    expect(screen.queryByRole('region', { name: 'Greetings from Cyprus!' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Add Paphos to My Trip' }));
    expect(screen.queryByRole('region', { name: 'Greetings from Cyprus!' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Write my postcard' })).toBeInTheDocument();
  });

  it('closes after a trip reset', async () => {
    const { user } = setup(['paphos', 'troodos']);
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));
    await user.click(screen.getByRole('button', { name: 'Reset trip' }));
    await user.click(screen.getByRole('button', { name: 'Yes, reset trip' }));
    expect(screen.queryByRole('region', { name: 'Greetings from Cyprus!' })).not.toBeInTheDocument();
  });

  it('copies the postcard text and announces it, again on a second press', async () => {
    const { user } = setup(['nicosia', 'troodos', 'paphos']);
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));

    await user.click(screen.getByRole('button', { name: 'Copy postcard' }));
    expect(await navigator.clipboard.readText()).toBe(EXAMPLE.join('\n'));
    const status = screen.getByRole('status');
    expect(status).toHaveTextContent('Postcard copied.');
    const firstText = status.textContent;

    await user.click(screen.getByRole('button', { name: 'Copy postcard' }));
    expect(status).toHaveTextContent('Postcard copied.');
    // The live region's text changes, so screen readers announce the message again.
    expect(status.textContent).not.toBe(firstText);
  });

  it('explains what to do when copying fails', async () => {
    const { user } = setup(['paphos']);
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValueOnce(new Error('denied'));

    await user.click(screen.getByRole('button', { name: 'Copy postcard' }));
    expect(screen.getByRole('status')).toHaveTextContent("Couldn't copy. Select the text and copy it yourself.");
  });

  it('closes with Close postcard and returns focus to Write my postcard', async () => {
    const { user } = setup(['paphos']);
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));
    await user.click(screen.getByRole('button', { name: 'Close postcard' }));

    expect(screen.queryByRole('region', { name: 'Greetings from Cyprus!' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Write my postcard' })).toHaveFocus();
  });

  it('is not saved: only the trip is stored', async () => {
    const { user } = setup(['paphos']);
    await user.click(screen.getByRole('button', { name: 'Write my postcard' }));
    expect(Object.keys(localStorage)).toEqual([TRIP_STORAGE_KEY]);
    expect(JSON.parse(localStorage.getItem(TRIP_STORAGE_KEY) ?? 'null')).toEqual(['paphos']);
  });
});
