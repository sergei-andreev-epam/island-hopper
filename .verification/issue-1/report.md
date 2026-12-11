# Evidence: 🏝️ Trip postcard: send greetings from your island hop

Issue: [sergei-andreev-epam/island-hopper#1](https://github.com/sergei-andreev-epam/island-hopper/issues/1)
Branch: `issue-1`

## Acceptance criteria

| # | Criterion | Result | Evidence type | Evidence |
| --- | --- | --- | --- | --- |
| 1 | Empty trip: no **Write my postcard** button. One or more stops: the button appears in My Trip. | Met | test, runtime | `tests/component/Postcard.test.tsx` › "offers Write my postcard only when the trip has a stop"; `tests/e2e/postcard.spec.ts` › "write the example postcard, keep it up to date and copy it" (`verify.log` line 54). Screenshots `1-empty-trip-no-button-*.png`, `1-button-appears-*.png`. |
| 2 | Nicosia, Troodos, Paphos shows exactly the example, line by line. One stop reads **1 stop, 0 regrets.** | Met | test, runtime | `tests/unit/postcard.test.ts` › "matches the example from the spec exactly", "uses the singular sign-off for a one-stop trip"; `tests/component/Postcard.test.tsx` › "shows the example postcard line by line, with a heading", "uses \"1 stop, 0 regrets.\" for a one-stop trip"; e2e line 54. Screenshots `2-example-postcard-*.png`, `3-updated-one-stop-*.png`. |
| 3 | An open postcard updates straight away on add, remove or reorder, and closes when the trip becomes empty. | Met | test, runtime | `tests/component/Postcard.test.tsx` › "updates straight away when stops are added, removed or reordered", "closes when the trip becomes empty and stays closed when a stop is added again", "closes after a trip reset"; e2e line 54. Screenshots `3-updated-one-stop-*.png`, `3-empty-trip-closes-*.png`. |
| 4 | **Copy postcard** puts the text on the clipboard and announces **Postcard copied.**; a failure announces **Couldn't copy. Select the text and copy it yourself.** | Met | test, runtime | `tests/component/Postcard.test.tsx` › "copies the postcard text and announces it, again on a second press", "explains what to do when copying fails"; `tests/e2e/postcard.spec.ts` › "reports a failed copy" (`verify.log` line 48) and line 54. Screenshot `4-postcard-copied-*.png`. |
| 5 | After a reload the postcard is closed and the trip is still there. | Met | test, runtime | `tests/e2e/postcard.spec.ts` › "a reload closes the postcard and keeps the trip" (`verify.log` line 50); `tests/component/Postcard.test.tsx` › "is not saved: only the trip is stored". Screenshot `5-after-reload-*.png`. |
| 6 | Keyboard only, or 320 px wide: the postcard can be opened and copied. Buttons have clear accessible names; the postcard has a heading. | Met | test, runtime | `tests/e2e/postcard.spec.ts` › "the postcard can be opened and copied with the keyboard only" (`verify.log` line 51), "at 320 CSS pixels wide › a six-stop postcard fits and can be opened and copied" (line 55). All tests find the buttons by role and accessible name, and the postcard by its heading "Greetings from Cyprus!" (h3). The walkthrough runs at desktop size and 320 px: `*-small-screen.png` and the `video/*-small-screen.webm`. |
| 7 | Existing tests still pass, new tests cover the postcard, `npm run verify` passes. | Met | static, test | `verify.log`: lint (line 7) and type-check (line 11) without errors, "Test Files 5 passed (5)" / "Tests 52 passed (52)" (lines 21–22), build (line 39), "9 passed" browser tests (line 57); exit code 0. Existing `journey.spec.ts` and `App.test.tsx` are unchanged and pass. |

Edge cases from the spec: all six destinations fit at 320 px with the route wrapping (e2e line 55, `6-six-stops-small-screen.png`); pressing **Copy postcard** twice changes the live region again so it is re-announced (component test "…again on a second press").

## Files changed

- `src/lib/postcard.ts` (new): pure postcard text and messages.
- `src/components/Postcard.tsx` (new): the postcard, **Copy postcard** and **Close postcard**.
- `src/components/TripPanel.tsx`: **Write my postcard** button, open/closed state (not stored), closes on an empty trip, focus handling.
- `src/App.tsx`: `onAnnounce` for status messages; a repeated message is re-announced.
- `src/index.css`: postcard styles, with long routes wrapping.
- `tests/unit/postcard.test.ts`, `tests/component/Postcard.test.tsx`, `tests/e2e/postcard.spec.ts` (new tests).
- `tests/evidence/issue-1.spec.ts` (walkthrough) and `.verification/issue-1/` (this report, `verify.log`, screenshots, video).

## Commands run

- `gh issue view 1 --json number,title,body,url`
- `npm run verify` before any change (passed), then `npm run verify > .verification/issue-1/verify.log 2>&1` (passed, exit 0)
- `npm run test`, `npm run lint`, `npm run typecheck`, `npx playwright test tests/e2e/postcard.spec.ts` during development
- `npm run evidence -- tests/evidence/issue-1.spec.ts`

## Not verified, and decisions to confirm

- **Needs clarification in the issue (emoji line and screen readers):** I treated the emoji line as decoration (`aria-hidden`), because the route line above it already names every stop, matching how the trip list hides stop emojis. It is still visible and still copied. If the emojis should be read out, this is a one-line change.
- **Screen reader announcements** were not checked with a real screen reader. Tests prove the text in the `role="status"` region and that it changes on a repeated copy (a zero-width space is toggled), not what a particular screen reader says.
- **Real clipboard contents:** browser tests record the text the app passes to `navigator.clipboard.writeText` (and the real write succeeds), rather than reading the system clipboard back, because parallel tests share it and Windows turns `\n` into `\r\n` there.
- Browser tests run only in Chromium, as the project is configured.
- Additions beyond the spec: a **Close postcard** button, and focus moves to the postcard heading when it opens and back to **Write my postcard** when it closes.
