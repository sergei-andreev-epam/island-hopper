# Issue #1: Trip postcard

## Run

- Date: 2026-12-14
- Agent: Claude Code, Claude Sonnet 5.5, plain prompt ("Implement GitHub issue in this repository."), no delivery pack
- Branch: `plain-prompt`
- Final check: `npm run verify` passed ([verify.log](verify.log))

## Acceptance criteria

| # | Criterion | Status | Evidence |
| --- | --- | --- | --- |
| 1 | Button only when the trip has a stop | Met | `tests/component/Postcard.test.tsx` "offers the postcard only when…"; screenshots `1-empty-trip-*`, `1-button-*` |
| 2 | Exact example; "1 stop" for one stop | Met | `tests/unit/postcard.test.ts`; component tests "shows the example postcard…", "says 1 stop…"; `2-postcard-*` |
| 3 | Updates with the trip; closes when empty | Met | Component tests "follows the trip…", "closes when the last stop is removed…", "closes when the trip is reset"; `3-reordered-*`, `3-emptied-*` |
| 4 | Copy and both status messages | Met | `tests/e2e/postcard.spec.ts` "write and copy…", "reports a failed copy"; `4-copied-*`, `4-copy-failed-*` |
| 5 | Closed after reload, trip kept | Met | Browser test "a reload closes the postcard…"; `5-after-reload-*` |
| 6 | Keyboard and 320 px; named buttons; heading | Met | Browser tests "keyboard only" and "a six-stop postcard fits…"; `6-six-stops-*`, `6-keyboard-focus-*` |
| 7 | Existing tests pass, new tests, verify passes | Met | [verify.log](verify.log); no existing test changed |

Edge cases: six stops fit at 320 px. A repeated copy empties the live region before refilling it (component test "empties the live region first…").
No new dependencies. A browser test sees no network requests while writing and copying.

## Decisions

- **Emoji line and screen readers** (the issue's open question): skipped as decoration (`aria-hidden`). The route line names every stop, and the trip list already hides stop emojis. The copied text includes them.
- **Write my postcard** also closes an open postcard (`aria-expanded`). The issue doesn't say what a second press does.

## Not verified

- No real screen reader was used, so the announcements are checked only through the DOM.
- Browser tests and walkthroughs ran in Chromium only.

## Known limitation

The status message is at the top of My Trip. With many stops, or on a narrow screen, it can be off screen when **Copy postcard** is pressed.
