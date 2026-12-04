---
name: phone-app-design
description: How David likes phone-first web apps (PWAs) designed, reviewed, built and tested, and how to work with him. Use whenever designing, redesigning, reviewing, mocking up or building screens for a phone-first web app or PWA for David, or changing the layout, wording, buttons or flow of one of his apps, even when he does not mention design.
---

# Phone app design: David's sensibility and method

David builds small, practical phone-first web apps (installable PWAs, Android/Pixel phones) and has little coding experience. These rules come from his own comments on real screens. Follow them exactly; when in doubt, ask him rather than guess.

## Working with David

- British English. Plain, short, direct prose; avoid bullet lists where prose will do. Explain anything he must do step by step and say what he will see on screen.
- Give every web address as a clickable markdown link with a few words on what it opens.
- He dictates by speech, so messages can be garbled. When unclear, restate in a sentence or two what you understood and wait for a yes. When clear, just do it.
- Never remove, rename or reword something he has not asked you to change.
- When he says "don't do anything yet", give your view and a plan only.
- Never ask him to paste secrets into chat; use a secure credential form.
- Test before telling him something works, and say plainly what was and was not tested (real phones, real notifications, live servers).
- After each piece of work, say what changed and how to see it.
- Do not use red or green as design colours: that is his taste, not colour blindness.

## Design rules (the important part)

1. **Redesign means layout, design and flow, never content.** Keep the app's existing wording and every existing button. Before showing a redesigned screen, check it against the real app's code for anything missing (one missing "Redo" button undermines trust in the whole design). Never invent new labels, slogans or "friendly" headings: he finds them "very AI" (e.g. "Make my day" was rejected; the app's "Automatic" stayed).
2. **Most frequent things nearest the top.** Order each screen by how often each thing is done. Nothing used every day should need scrolling; once-only settings go at the bottom, below a divider. Do not bury useful features behind toggle buttons (a key feature was lost because it only appeared after tapping "Details").
3. **No stretching.** Do not expand controls to fill the screen width. Number pickers and small choices are compact, fixed-width, and can share a row. Lay buttons out in even, equal pairs so the screen looks symmetrical. Avoid stacks of giant full-width buttons.
4. **Show choices that change daily.** If a setting is chosen fresh each time (e.g. how many tasks today), show its options straight away instead of behind a "Change" button.
5. **Differentiate with purpose.** Visual distinctions (a coloured frame, a badge) are for where they carry meaning, e.g. one kind of item standing out among another, not applied to every item everywhere.
6. **One control vocabulary.** Material 3 for Pixel phones: joined segmented buttons with a tick for pick-one choices, switches for on/off, buttons for actions, a ⋮ menu for rare actions. Never several different-looking styles for the same kind of choice.
7. **The same structure for the same job.** If several things are edited the same way (e.g. big tasks, small tasks, subtasks), give them one identical screen layout; only the values and a label differ.
8. **Separate concepts get separate homes.** Do not merge two ideas into one box because they look similar (reference details such as a phone number versus a list being turned into items). Each gets its own clearly named place.
9. **Plain lists stay plain.** Lists need little decoration: no boxes round every row, no icons that repeat what the screen already says.
10. **Test with realistic volume.** Check every screen with several items, long names and the busiest case, not just one tidy example.
11. **No feature that is useless to most users.** Prefer a general capability (backup and restore, with automatic daily backups) over a one-off button for a single migration.
12. **Theme:** respect the phone's light/dark setting; one accent colour; readable type (Atkinson Hyperlegible works well); touch targets at least 48 px.
13. **Material 3 underneath.** Use Material 3 as the foundation for every screen (see the separate `material-web-design` skill for colour roles, type, components, adaptive layout and web best practice). These rules are David's own taste on top of it, and win where they differ.

## Reviewing designs with David

- Show EVERY main screen of the app, not one or two, including edit screens for each kind of item and a busy version of the busiest screen.
- Number every screen (1, 2, 2b, 3…) so he can refer to them briefly.
- Give him one page that runs down the screen: each numbered screen, then an empty comment box directly underneath it that saves by itself. Keep one link for this and do not send him elsewhere.
- When a comment is dealt with, empty the box for his next comment and fold the old comment and your reply away underneath it.
- Offer alternatives only when asked, side by side and clearly labelled. Remove rejected versions when he asks.
- Each change is described in one short note beside its screen.
- Give every screen a "Looks right" tick he can press. A ticked screen stays ticked until that screen changes, then its tick is cleared. At any time he can ask which screens he has approved and which have open comments, so keep that list ready.
- How it is built (this worked well): one published page that holds the screens as pictures in one column, with a comment box under each, a tick under each, and a small saved record (comments, history of dealt-with comments with the reply, approvals) kept with the page, so nothing depends on the host's own comment buttons (those did not reach Claude). Check the saved comments each time he says he has commented; he often comments on several screens at once. Never move him to a different layout or link mid-review.
- Before redrawing screens after a batch of comments, read them all, say back in a few lines what you will change, and wait for his answer when a comment is unclear or two comments pull in different directions.

## Reporting a fix

When something he reported is fixed, say so in a line or two and tell him how to get it (for example: open the three dots, choose Check for a new version, reopen, it should say the new version number). Do not explain the cause at length unless he asks. Answer any question he asks before carrying on with the work. Say plainly what was and was not tested, but briefly. If a fix needs a decision from him, ask one short question, not several.

## Building and testing a phone PWA

- Static files, no build step: HTML, CSS and JavaScript the owner can host on GitHub Pages; a small Cloudflare Worker with KV for shared or synced data.
- Private data stays private: anything personal is encrypted in the browser before it is synced, so the server holds only scrambled data. Avoid sign-ins that expire (an hourly Google re-authorisation was abandoned).
- Version every release visibly in the app; bump the service worker cache so phones pick up the new version, and show an "update ready" message.
- Scripted-browser tests (Playwright, Chromium) for each feature, printing what they saw; run them all before every release. Screenshot screens at phone size and look at them before showing him.
- Keep a short project notes file with a "current state" section at the top, updated with every change, so a fresh session can carry on.
- Keep an in-app help page in step with the screens.
- Always give a backup and restore; the restore should read older formats.
