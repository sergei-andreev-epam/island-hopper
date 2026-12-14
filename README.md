# Island Hopper

![Island Hopper: build a little Cyprus adventure. A sailing boat hops between six island stops along a dashed route.](docs/banner.svg)

Island Hopper is a small React app for planning a trip around Cyprus. Pick destinations, put them in order, watch your route appear on the map, and find your trip still there when you come back.

It's the practice app for the **Cyprus AI Upskilling Program - Agentic Software Delivery**. You won't build the next feature by hand. You'll build an AI delivery pack that does it for you, and proves that it worked.

> 🧭 **Start here:** the [four-week curriculum](https://github.com/calum-tomeny-epam/apm-marketplace/blob/main/docs/curriculum.md) says what to do each week. This page explains the app and the starter issue.

![Island Hopper with Nicosia, Troodos and Paphos in My Trip, numbered on a map of Cyprus](docs/screenshot.png)

## Your challenge

1. **Fork this repository** and clone your fork.
2. **Turn on Issues in your fork.** Forks start with Issues switched off: go to **Settings → General → Features** and tick **Issues**.
3. **Read the starter issue**, [Trip postcard (#1)](https://github.com/calum-tomeny-epam/island-hopper/issues/1). It's a small, fun feature written as a **spec** ([spec-driven development](https://github.com/github/spec-kit)): it says what to build and why, with testable acceptance criteria, and leaves the how to your pack.
4. **Copy it into your fork.** Open a new issue in your fork with the same title, and paste the part of #1 between the ✂️ lines. Your pack will work from that issue.
5. **Point `gh` at your fork**, so your pack reads your copy of the issue and not the original. In your fork's folder:

   ```sh
   gh repo set-default <github-user>/island-hopper
   gh issue view 1
   ```

6. **Build your pack** in [apm-marketplace](https://github.com/calum-tomeny-epam/apm-marketplace). Its README explains what APM is, how to make a pack, and how to install it here.
7. **Deliver the issue.** In your fork, ask your pack to deliver it:

   ```text
   /deliver-item 1
   ```

   Use your own issue number. The pack should implement the feature, test it, and leave evidence that each acceptance criterion is met.
8. **Check its work.** Run the app, read the diff, run `npm run verify` yourself, and compare what the pack claims with what you see.

There's no single right answer. How your pack plans, tests, proves and reflects is up to you.

## New to this? Start here

- [Claude Code overview](https://code.claude.com/docs/en/overview) and [skills](https://code.claude.com/docs/en/skills): the agent and how `/deliver-item` works
- [APM documentation](https://microsoft.github.io/apm/): packaging and installing agent skills
- [GitHub Spec Kit](https://github.com/github/spec-kit): spec-driven development
- [Testing Library guiding principles](https://testing-library.com/docs/guiding-principles) and [Playwright](https://playwright.dev/docs/intro): how this app is tested
- [WCAG 2.2 at a glance](https://www.w3.org/WAI/standards-guidelines/wcag/glance/): the accessibility basics the app follows
- [GitHub CLI manual](https://cli.github.com/manual/): reading issues from the terminal

More in the marketplace's [resources page](https://github.com/calum-tomeny-epam/apm-marketplace/blob/main/docs/resources.md).

## Running the app

You need [Node.js](https://nodejs.org/) 26.13.1 (see `.nvmrc`) and Git.

```sh
npm ci
npx playwright install chromium
npm run dev
```

Then open <http://localhost:5173>.

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the app in development mode |
| `npm run test` | Unit and component tests (Vitest and React Testing Library) |
| `npm run test:e2e` | Browser tests against the production build (Playwright) |
| `npm run evidence -- <walkthrough>` | Screenshots and video of a feature walkthrough, at desktop size and 320 px wide (see `AGENTS.md`) |
| `npm run verify` | Lint, type-check, test, build and browser-test. Fails on the first problem. |

`lint`, `typecheck`, `build` and `preview` are also available on their own.

## What the app does today

- 🏙️ Shows six destinations: Nicosia, Larnaca, Limassol, Paphos, Troodos and Ayia Napa.
- ➕ Adds them to **My Trip**, each at most once.
- ↕️ Removes stops, and reorders them with Move up and Move down.
- 🔢 Shows how many stops there are.
- 🗺️ Shows a map of Cyprus, with your stops numbered in trip order and joined by a dashed route.
- 🔄 Resets the trip after asking you to confirm.
- 💌 Writes a postcard from your trip, ready to copy and send to friends.
- 💾 Saves the trip in your browser, so it survives a reload.

It works with a keyboard and on a phone-sized screen. There's no backend and nothing is fetched from the internet.

## Where things are

```text
src/
  App.tsx              Trip state and status messages
  components/          The UI pieces, including the trip map
  data/destinations.ts The six destinations and where they are on the map
  lib/                 Trip logic and saving to localStorage
  index.css            All styles
tests/
  unit/ component/ e2e/
  evidence/            Walkthroughs that record screenshots and video
.verification/         Where your pack saves its evidence (see its README)
AGENTS.md              Project context and the evidence adapter for agents
CLAUDE.md              Loads AGENTS.md into Claude Code
```

`AGENTS.md` is this repository's **stack adapter**: it tells your pack how to produce each type of evidence here (tests, runtime observations, static checks), and which command verifies the project. Your pack should read it rather than hard-code island-hopper's commands, so the same pack can work on another repository.

Installing a pack with `apm install` adds `apm.yml`, `apm.lock.yaml` and `.claude/` to your checkout. `.gitignore` keeps them out of your commits.

## Licence

[MIT](LICENSE)
