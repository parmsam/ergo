# Changelog

All notable changes to ergo. Versions follow [semver](https://semver.org); the version in `package.json` is shown in the app header and in Settings → About.

## [0.13.0] - 2026-12-12

### Changed
- **Fewer interruptions by default.** The posture reset nudge is now off by default. Its 15 min interval was never researched, and it added four prompts an hour on top of the two timers. Turn it on under Extra nudges on Today or in Settings. Existing settings are kept.
- **First run asks: "Do you have a standing desk?"** Yes keeps 20-8-2 (sit, stand, move). No switches to the 2 min walk every 20 min (trial evidence), since a "stand and keep working" cue doesn't fit a regular desk. The walk rule runs on the same 20 min rhythm as the eye timer, so the breaks arrive together. Picking a body rule in Settings also answers the question.
- The getting-started text says the second timer is to "get up and move".

## [0.12.0] - 2026-12-12

### Changed
- **Clearer Today page.** Each timer card shows its schedule in plain words, with a **Change** chip that opens Settings and the evidence badge beside it, so the badge no longer wraps onto its own line on phones. Before you start, the ring says what it counts down to ("until you look away") instead of "cycle 20m".
- **Extra nudges** (posture reset, exercise snack) are now a card of labelled on/off switches with a short description and a countdown, instead of chips where "off" was easy to miss.
- Today's tiles say "none due yet" instead of "0 of 0 · –".
- **Settings regrouped** by task: Schedule, Extra nudges, Sound & notifications, During a break, Goals, App (with a "Your data" group) and About. Each section has a one-line intro. Volume only appears when sound is on, and the iPhone silent-switch option is greyed out where it can't work.
- Progress shows a short note in empty charts instead of a row of dashes.
- Toasts appear at the bottom of the screen so they never cover the page links. During a break they move to the top, clear of Done, Snooze and Skip.

### Fixed
- Every hint in Settings showed up as a boxed panel that looked like a text field. The v0.11.0 info box and the settings hint shared a class name.

## [0.11.0] - 2026-11-01

### Changed
- The getting-started text and the "First reminder" line on Today are now info boxes with a close button. Closing one is remembered; Settings → App → **Show tips again** brings them back.

## [0.10.1] - 2026-11-01

### Fixed
- The first-run header text on Today was four long, ragged blocks around Start. The copy is shorter, lines wrap evenly, and "Allow notifications" looks like a link.

## [0.10.0] - 2026-11-01

### Changed
- **First-run polish.** The intro now says what the two timers do and that reminders only fire while ergo is open. The header chip reads "Not started" instead of "Off". Header icons gain text labels on wide screens. Today's empty `0 of 0` tiles stay hidden until there is something to show. Nudge chips are announced as toggles, "Break now" explains why it is disabled, and evidence badges say what they mean. The First reminder line groups reminders that land together and is shorter. Nudge chips explain themselves on hover. Before the first Start, a short line explains why to allow notifications. Rings are smaller on phones so more fits above the fold.

## [0.9.2] - 2026-11-01

### Added
- **Next up line** switch in Settings → App, on by default. It hides the "Next up" and "First reminder" line on Today; the Next hour card stays.

## [0.9.1] - 2026-11-01

### Changed
- The **Next up** line on Today names only the soonest reminder (and any that land at the same moment), so it stays on one line. The Next hour card shows the rest.

## [0.9.0] - 2026-11-01

### Added
- **Next hour** card on Today while reminders run: eye, body and nudge cues and breaks on one 60 min timeline, so the order of what's coming is clear. "Show as list" gives the same information as a table.

## [0.8.0] - 2026-11-01

### Added
- **Next up** line on Today while reminders run: every lane's next cue or break, soonest first (for example "Posture reset in 12:40 · Eye break in 17:40"). Hidden while paused.
- Before you start, Today says what the first reminder will be and when, and notes that the posture interval is a default you can change.

## [0.7.1] - 2026-11-01

### Fixed
- When a body break finished on its own, the eye timer restarted but an eye chime for the old time stayed queued, so it could ring with nothing on screen. Chimes are now rescheduled whenever the eye timer restarts.

## [0.7.0] - 2026-10-28

### Added
- **Ring until I respond** (Settings → Breaks, off by default). Like an alarm: when a break is due the chime repeats every 15 s, the notification stays on screen with Start and Snooze, and the countdown waits until you press Start, Done, Snooze or Skip (or Enter). After 5 min with no answer the break counts as missed. iPhone and iPad pause web audio in the background, so there you get the notification only.

## [0.6.2] - 2026-10-28

### Fixed
- The tab title keeps its 👁 and 🧍 timers while paused, marked with ⏸, instead of switching to plain "Paused".

## [0.6.1] - 2026-10-27

### Added
- The eye logo in the header blinks every few seconds while reminders are running. Paused or off, it stays open. No blinking with reduced motion.

## [0.6.0] - 2026-10-27

### Added
- **Pop-out mini timer** (Chrome and Edge). A small always-on-top window with both countdowns and Start/Pause. During a break it shows the break with Done and Skip. Press <kbd>P</kbd> or use the header button.
- **Full screen** button in the header (<kbd>F</kbd>), where the browser supports it.
- **One timer only.** Each track's rule now has an **Off** choice, so you can run just the eye timer or just the body timer. Today shows a single centered lane, and the off track's tiles are hidden.

### Notes
- The pop-out and full-screen buttons are hidden on phones: there's no room, and phones have no pop-out window.

## [0.5.1] - 2026-10-27

### Changed
- **Settings icon is a gear.** The old one looked like a sun and read as a theme toggle.
- Settings: rule dropdowns show the short rule name (no more cut-off text), and the chosen rule's description appears under the label. Every number field now shows its unit.
- Pause and End day are the same size.

### Fixed
- The full-screen break is now opaque. The Today page's own timers used to show faintly behind it.
- Phones: Done, 5 min and Skip fit on one row (keyboard hints are hidden on touch screens), and the break no longer runs off the bottom of the screen.
- Phones: the lane icon no longer squashes, and the evidence badge sits under the rule text instead of squeezing it.

## [0.5.0] - 2026-10-27

### Added
- **Ring when iPhone is silenced** (on by default). On iPhone and iPad (Safari, iOS 17+), chimes now play even with the silent switch on, using Safari's Audio Session API. ergo switches to "playback" only from just before each chime until just after, then hands audio back, because holding playback mode can pause other audio such as music.

### Notes
- iOS still suspends web apps in the background, so chimes only play while ergo is open on screen. System notification sounds follow iOS's own silent and Focus settings; a web app can't override them.

## [0.4.0] - 2026-10-27

### Added
- **Page icons in the header** (top right) for Today, Progress, Guide and Settings, replacing the floating bottom bar (which covered content on phones).

### Fixed
- Mobile: Settings rows with dropdowns now stack so long option text doesn't squeeze them; the Progress table scrolls inside its card; and horizontal overflow is clipped at the root so pages can't appear zoomed out.

## [0.3.0] - 2026-10-27

### Added
- **"Look around" eye exercise** in the eye-break rotation: slow up/down, left/right and diagonal eye movements, then rest. Labelled **Mixed evidence**: small, low-quality studies and a yoga trial (Telles 2006) report less eye fatigue, but nothing isolates eye movements. Evidence in `evidence/eye-movement-exercises.md`.
- Exercises can carry their own evidence label and link in the Guide.
- **Expand all / Collapse all** for each area of the exercise library.

### Fixed
- Today: the Pause menu opened upward, off the top of the screen, so its options couldn't be seen or picked. It now opens downward.
- Today: choosing a pause option, Resume or End day didn't update the controls (no Resume button appeared after pausing) until something else redrew the page.
- Guide: double-clicking an exercise card could leave a stale painted block behind. Cards no longer stretch their row-mates, the view's entry animation no longer holds a composited layer, and card titles aren't text-selected on double-click.

### Changed
- CI and deploy workflows use current GitHub Actions versions (checkout/setup-node/upload-artifact v7, upload-pages-artifact/deploy-pages v5), clearing the Node 20 deprecation warning.

## [0.2.0] - 2026-10-27

### Added
- **"3 min active / 30" body rule** (Dempsey 2016): every 30 min, 3 min of half-squats, calf raises, knee raises, glute squeezes or a walk. Includes new no-equipment exercises.
- **Daily sitting budget** (Canadian 24-Hour Movement Guidelines: 8 h or less):
  - A "Sitting (est.)" tile on Today, and a sitting chart with a budget line on Progress.
  - A coach note near the limit.
  - Configurable; 0 hides it.
- **Exercise snack nudge** (Stamatakis 2022): an optional vigorous minute every 2 h, with "Did it" logging and a tile on Today.
- **Myths** in the Guide: blue-light glasses, 90-90-90 posture, "a standing desk solves sitting", "screens permanently damage eyes".
- New **Observational** evidence label for cohort-study findings.
- Evidence: `sitting-budget.md`, `exercise-snacks.md`, `blue-light-glasses.md`; Dempsey 2016 added to `walking-breaks.md`; Nosch 2015 added to `blinking-dry-eye.md`; the 90-90-90 myth added to `posture-variety.md`.

### Changed
- Standing time you confirm is recorded and subtracted from estimated sitting.
- "I'm standing" and "Did it" also work for 10 minutes after a cue ends.
- Settings label nudge intervals as defaults rather than researched numbers.
- Lighter rendering (no full-screen blur filters on the background or cards) for smoother performance on slower devices.

### Removed
- **The blink nudge.** People normally blink 15–20 times a minute, so a reminder every few minutes didn't address the real problem (fewer, incomplete blinks during screen use). Blinking stays in eye-break exercises and dry-eye tips.

### Fixed
- CI: end-to-end tests timed out in Linux WebKit, which blocked the first Pages deploy.

## [0.1.0] - 2026-10-27

First release.

### Added
- **Eye and body tracks** running side by side, derived from timestamps (no drift), with phase timelines.
- **Rules**:
  - Eyes: 20-20-20, 30-30-30, and the hourly NIOSH microbreak.
  - Body: 20-8-2 sit/stand/move, 5 min walk every 30, and 2 min walk every 20.
  - Custom rules for both tracks.
- **Evidence:** every rule labeled with its evidence strength and linked to sourced write-ups in `evidence/`.
- **Break overlay:** animated visuals, a guided exercise stepper (14 exercises), Done / Snooze / Skip, and a corner-card mode.
- **Standing cues** with "I'm standing" logging.
- **Nudges:** blink and posture-reset.
- **Coaching:** a daily coach note and gentle escalation after repeated skips.
- **Workstation checklist:** 12 sourced items.
- **Progress:** daily ergo score, streak, 7-day charts (with a table view), and a break log.
- **Alerts:** chimes scheduled on the Web Audio clock, and system notifications with Done/Snooze actions.
- **Away handling:** a sleeping laptop counts as a break and restarts the cycles.
- **Pausing:** pause for meetings, with auto-resume.
- **Installable PWA:** offline support, link actions and app shortcuts.
- **Keyboard shortcuts.** Light and dark themes. Reduced-motion support.
- **Data:** JSON backup export and import. No activity monitoring.
