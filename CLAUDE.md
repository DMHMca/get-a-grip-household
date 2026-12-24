# Get a Grip Household

A to-do and planning app for a household of two, Lauren and Josh, forked from the owner's personal Get a grip. A static web app (PWA) on GitHub Pages with a small Cloudflare Worker as the shared store. No build step.

- The app in use: https://dmhmca.github.io/get-a-grip-household/next/ (folder `next/`, versions `N0.x`). It stays at that address because people's data is stored under it.
- The repository root holds the older app (`H1.45`), kept as an untouched fallback. **Work in `next/`.**
- The repository is public. Never commit secrets, household codes, real tasks or personal details about anyone.

## The owner and how to work with him

- Not a programmer, but technically and strategically expert. Explain code and tool terms; do not simplify the reasoning.
- British English. Be terse. When something is finished, say so in a line. Beyond that, say only what he needs to know, decide or do, including anything that failed, was not checked or carries a risk.
- Do the work yourself wherever your tools allow, including in the browser. Hand him only what you cannot or must not do.
- When he must act, give one simple step, then stop. He usually replies with a screenshot; check it, then give the next. Put anything to copy in its own block, and give web addresses as clickable links.
- Major work, or anything hard to undo: agree the goals, structure, pitfalls and plan with him first. Quick jobs: state the approach and main pitfall in a line or two, then get on with it.
- If an attempt fails, find out why before trying again.
- Use a tested script, not a model, for anything that must be repeatable.
- He dictates, so messages can be garbled. If a request is ambiguous, say what you understand and wait for a yes.
- Never remove or rename something he has not clearly asked you to.
- Never ask him to paste secrets into chat.

## Where to look

- `next/tasks.html`: the app itself (Today, Big, Small, Master, Categories, editing, sync).
- `next/index.html`: the older "wall planner" side, off by default.
- `next/help.html`: in-app help. It quotes button names, so update it in the same release as any screen change.
- `worker/worker.js`: the shared store and reminders. Its routes are listed at the top. Changes take effect only once deployed to the owner's Cloudflare account; `VAPID_PRIVATE` is a Worker secret.
- `tests-next/`: the checks for `next/`. `tests/` covers the old app at the root.
- `docs/HISTORY.md`: the full decision log. Search it when you need to know why something is as it is; do not read it all.
- Never change the `get-a-grip` repository for household work.
- **AI Tracker** (the owner's separate, private project, repository `DMHMca/ai-tracker`): Get a grip is planned to show its "next steps" list. Both are prototypes and change often. Before any work on that feature, pull it and read "Get a grip will read this list" in its `BUILD-CONTRACT.md`, including "Notes between the two projects", which is where the two sessions leave each other messages; the Tracker owns the format. If what Get a grip needs from it changes, update that section in the same piece of work. Never copy its contents into this public repository.

## Product rules (do not change without asking)

- Every household task belongs to one person, never both.
- Personal tasks never reach the shared list. Personal sync sends only encrypted data (`/p/`).
- Both people have exactly the same controls, and whoever gives a task can see whether it is done.
- Wording stays neutral. Nothing may suggest that anyone is behind or to blame.
- Dates are quiet: optional, and never marked overdue. Regular payments have their own list, kept out of Small, Master and Today's picks.
- Say "big task", "small task" and "category"; never "big job" or "activity".
- Lauren's and Josh's names stay in the code for now (`NAMES`).

## Design rules

- Change layout, design and flow only. Do not reword, add, rename or drop buttons unless asked, and do not invent copy.
- What is used most goes nearest the top; rare settings go at the bottom.
- Reuse the existing control styles; never invent a second style for the same thing. Joined buttons for pick-one, a grid of headings on edit screens, and + always means add.
- Do not stretch controls to fill the width. Centre content on wide screens.
- Material 3 for Pixel phones, plum accent, Atkinson Hyperlegible. No red or green, except the red marker on Important payments.

## Pitfalls

- Never give two functions the same name in `tasks.html`: the later one silently wins, and this once broke the app on every start.
- Never pass a filtered copy of the day's plan to a handler that changes `pl.items`; filter only what is shown (`visItems`).
- `next/` stores its data under `gagn.*` and the old app under `gagh.*`. They share a web address, so keep them distinct.
- If the app opens blank, `next/recover.html` can save the data and show the error.

## Releasing

1. Raise `APP_VERSION` in both `next/index.html` and `next/tasks.html`, and `CACHE` in `next/sw.js`.
2. Add an entry to `CHANGES` in `next/tasks.html`, in words Lauren and Josh would use.
3. Run `tests-next/run.sh` (set-up is in `tests-next/README.md`) and read what the checks print, not only pass or fail.
4. Commit with a plain-English message and push to `main`.
5. Tell the owner to wait for the green tick on the Actions page, then reload once or twice.

Record decisions and version notes in `docs/HISTORY.md`, not here. Add to this file only what every session needs.
