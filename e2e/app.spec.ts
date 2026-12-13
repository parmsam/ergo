import { expect, open, test } from './helpers';

// awayMin is raised because fastForward jumps the clock in one step, which otherwise reads as the laptop sleeping.
const quiet = { settings: { nudges: { posture: { on: false, everyMin: 15 }, snack: { on: false, everyMin: 120 } }, notify: false, awayMin: 60 } };

test('starts, runs an eye break at 20 min, and logs it', async ({ page }) => {
  await open(page, quiet);
  await expect(page.getByRole('heading', { name: 'Eyes' })).toBeVisible();
  await page.getByRole('button', { name: 'Start reminders' }).click();
  await expect(page.locator('[data-bind="status"]')).toHaveText('Running');

  await page.clock.fastForward('20:00');
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible({ timeout: 4000 });
  await expect(dialog.getByRole('heading', { name: 'Look far' })).toBeVisible();
  await dialog.getByRole('button', { name: /Done/ }).click();
  await expect(dialog).toBeHidden({ timeout: 4000 });

  await expect(page.locator('.tile').first()).toContainText('1');
  await expect(page).toHaveTitle(/👁 1?\d:\d\d · 🧍 \d+:\d\d/);
});

test('stand cue shows a toast on 20-8-2', async ({ page }) => {
  await open(page, quiet);
  await page.getByRole('button', { name: 'Start reminders' }).click();
  await page.clock.fastForward('20:00');
  // Dismiss the eye break that lands at the same time.
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible({ timeout: 4000 });
  await dialog.getByRole('button', { name: /Done/ }).click();
  await expect(dialog).toBeHidden({ timeout: 4000 });
  await expect(page.getByText('Time to stand')).toBeVisible({ timeout: 4000 });
  // Toasts sit at the bottom so they never cover the page links in the header.
  await expect(page.locator('body')).not.toHaveClass(/in-break/);
  const toastBox = (await page.locator('.toast[data-id="cue-body"]').boundingBox())!;
  const navBox = (await page.getByRole('navigation', { name: 'Pages' }).boundingBox())!;
  expect(toastBox.y).toBeGreaterThan(navBox.y + navBox.height);
  await page.getByRole('button', { name: 'I’m standing' }).click();
  await expect(page.getByText('Time to stand')).toBeHidden();
});

test('break now, snooze and skip from the keyboard', async ({ page, isMobile }) => {
  test.skip(isMobile, 'keyboard shortcuts are a desktop feature');
  await open(page, quiet);
  await page.keyboard.press(' ');
  await page.keyboard.press('b');
  await expect(page.getByRole('dialog').getByRole('heading', { name: 'Move' })).toBeVisible();
  await page.keyboard.press('z');
  await expect(page.getByRole('dialog')).toBeHidden({ timeout: 4000 });
  await page.keyboard.press('e');
  await page.keyboard.press('s');
  await page.getByRole('link', { name: 'Progress', exact: true }).click();
  await expect(page.locator('.log-row')).toHaveCount(2);
  await expect(page.locator('.log-row .st').first()).toHaveText('skipped');
});

test('changing the eye rule in the guide applies it', async ({ page }) => {
  await open(page, quiet, '#guide');
  await page.locator('.rule-card', { hasText: '30-30-30' }).getByRole('button', { name: 'Use this' }).click();
  await expect(page.locator('.rule-card.selected', { hasText: '30-30-30' })).toBeVisible();
  await page.getByRole('link', { name: 'Today', exact: true }).click();
  await expect(page.locator('.lane.eye .time')).toHaveText('30:00');
});

test('workstation checklist persists', async ({ page }) => {
  await open(page, quiet, '#guide');
  await page.getByText('No glare: screen side-on to windows').click();
  await page.reload();
  await expect(page.locator('[data-check="glare"]')).toBeChecked();
});

test('link action starts a body break', async ({ page }) => {
  await open(page, quiet, '?do=break&lane=body');
  await expect(page.getByRole('dialog').getByRole('heading', { name: 'Move' })).toBeVisible();
});

test('guide shows sourced myths and the 3 min active rule', async ({ page }) => {
  await open(page, quiet, '#guide');
  await expect(page.getByText('Blue-light glasses prevent digital eye strain.')).toBeVisible();
  await page.locator('.rule-card', { hasText: '3 min active / 30' }).getByRole('button', { name: 'Use this' }).click();
  await page.getByRole('link', { name: 'Today', exact: true }).click();
  await expect(page.locator('.lane.body .time')).toHaveText('30:00');
  await page.getByRole('button', { name: 'Start reminders' }).click();
  await expect(page.locator('.tile', { hasText: 'Sitting (est.)' })).toContainText('of 8h budget');
});

test('exercise snack toast logs when acknowledged', async ({ page }) => {
  await open(page, { settings: { ...quiet.settings, nudges: { ...quiet.settings.nudges, snack: { on: true, everyMin: 30 } } } });
  await page.getByRole('button', { name: 'Start reminders' }).click();
  await page.clock.fastForward('30:00');
  await page.getByRole('button', { name: 'Did it' }).click({ timeout: 5000 });
  await page.keyboard.press('Escape');
  await expect(page.locator('.tile', { hasText: 'Exercise snacks' })).toContainText('1');
});

test('opening an exercise card does not stretch its row-mates', async ({ page }) => {
  await open(page, quiet, '#guide');
  const palming = page.locator('.ex-card', { hasText: 'Palming' });
  const farGaze = page.locator('.ex-card', { hasText: 'Far gaze' });
  const before = (await farGaze.boundingBox())!.height;
  await palming.locator('summary').click();
  await expect(palming.locator('ol')).toBeVisible();
  expect((await farGaze.boundingBox())!.height).toBe(before);
  await palming.locator('summary').dblclick();
  expect(await page.evaluate(() => String(getSelection()))).toBe('');
});

test('expand all opens and collapses an exercise area', async ({ page }) => {
  await open(page, quiet, '#guide');
  const eyes = page.locator('.area-head', { hasText: 'Eyes' });
  const cards = page.locator('[data-area="Eyes"] details');
  await eyes.getByRole('button', { name: 'Expand all' }).click();
  for (const d of await cards.all()) await expect(d).toHaveAttribute('open', '');
  await expect(eyes.getByRole('button')).toHaveText('Collapse all');
  await cards.first().locator('summary').click();
  await expect(eyes.getByRole('button')).toHaveText('Expand all');
  await eyes.getByRole('button').click();
  await eyes.getByRole('button', { name: 'Collapse all' }).click();
  for (const d of await cards.all()) await expect(d).not.toHaveAttribute('open', '');
});

test('pause menu, resume and end day update the controls', async ({ page }) => {
  await open(page, quiet);
  await page.getByRole('button', { name: 'Start reminders' }).click();
  await page.getByRole('button', { name: 'Pause' }).click();
  await page.getByRole('menuitem', { name: 'For 30 minutes (meeting)' }).click();
  await expect(page.getByRole('button', { name: 'Resume' })).toBeVisible();
  await expect(page.locator('[data-bind="status"]')).toHaveText('Paused');
  await expect(page.locator('[data-bind="paused"]')).toContainText('Paused until');
  await expect(page).toHaveTitle(/^⏸ 👁 \d+:\d\d · 🧍 \d+:\d\d$/);
  await page.getByRole('button', { name: 'Resume' }).click();
  await expect(page.getByRole('button', { name: 'Pause' })).toBeVisible();
  await expect(page.locator('[data-bind="status"]')).toHaveText('Running');
  await page.getByRole('button', { name: 'End day' }).click();
  await expect(page.getByRole('button', { name: 'Start reminders' })).toBeVisible();
  await expect(page.locator('[data-bind="status"]')).toHaveText('Not started');
});

test('header icons navigate between pages', async ({ page }) => {
  await open(page, quiet);
  const nav = page.getByRole('navigation', { name: 'Pages' });
  for (const name of ['Progress', 'Guide', 'Settings', 'Today']) {
    await nav.getByRole('link', { name }).click();
    await expect(nav.getByRole('link', { name })).toHaveAttribute('aria-current', 'page');
  }
});

test('settings rule dropdowns show short names, with the chosen rule described in the hint', async ({ page }) => {
  await open(page, quiet, '#settings');
  const eye = page.getByRole('combobox', { name: 'Eye rule' });
  await expect(eye.locator('option:checked')).toHaveText('20-20-20');
  await eye.selectOption('30-30-30');
  await expect(page.locator('.field', { hasText: 'Every 30 min, look 30 ft away for 30 s' })).toBeVisible();
});

test('break actions fit on screen without scrolling', async ({ page }) => {
  await open(page, quiet);
  await page.getByRole('button', { name: 'Start reminders' }).click();
  await page.getByRole('button', { name: 'Break now' }).nth(1).click();
  const dialog = page.getByRole('dialog');
  for (const name of ['Done', '5 min', 'Skip']) await expect(dialog.getByRole('button', { name })).toBeInViewport({ ratio: 1 });
});

test('no page is wider than the screen', async ({ page }) => {
  await open(page, quiet);
  for (const view of ['today', 'stats', 'guide', 'settings']) {
    await page.evaluate((v) => (location.hash = v), view);
    await page.locator('details.table-view').evaluateAll((els) => els.forEach((d) => ((d as HTMLDetailsElement).open = true)));
    const wide = await page.evaluate(() => {
      const vw = document.documentElement.clientWidth;
      return [...document.querySelectorAll('#view *:not(.table-scroll *)')].filter((e) => e.getBoundingClientRect().right > vw + 1).length;
    });
    expect(wide, `${view} has elements past the right edge`).toBe(0);
  }
});

test('chimes switch the audio session to playback (iPhone silent switch) and back', async ({ page }) => {
  // Stand-in for Safari's navigator.audioSession, recording every type the app sets.
  await page.addInitScript(() => {
    const seen: string[] = [];
    let type = 'auto';
    Object.defineProperty(navigator, 'audioSession', {
      value: { get type() { return type; }, set type(v: string) { type = v; seen.push(v); } },
    });
    (window as unknown as { __sessionTypes: string[] }).__sessionTypes = seen;
  });
  await open(page, quiet, '#settings');
  await expect(page.getByText('Chimes play even with the silent switch on')).toBeVisible();
  await page.getByRole('button', { name: 'Test', exact: true }).first().click();
  await expect.poll(() => page.evaluate(() => (navigator as unknown as { audioSession: { type: string } }).audioSession.type)).toBe('playback');
  await page.clock.runFor(3000);
  await expect.poll(() => page.evaluate(() => (navigator as unknown as { audioSession: { type: string } }).audioSession.type)).toBe('auto');
});

test.describe('pop-out mini timer', () => {
  // Stand-in for Document Picture-in-Picture (Chromium only): a popup window we can inspect.
  const fakePip = () => {
    (window as unknown as { documentPictureInPicture: unknown }).documentPictureInPicture = {
      window: null,
      requestWindow: async () => window.open('', 'pip', 'width=260,height=210')!,
    };
  };

  test('mirrors both lanes and drives the real controller', async ({ page, context, isMobile }) => {
    test.skip(isMobile, 'desktop feature');
    await page.addInitScript(fakePip);
    await open(page, quiet);
    const [popup] = await Promise.all([context.waitForEvent('page'), page.getByRole('button', { name: 'Pop out mini timer' }).click()]);
    await expect(popup.getByRole('button', { name: 'Start' })).toBeVisible();
    await popup.getByRole('button', { name: 'Start' }).click();
    await expect(page.locator('[data-bind="status"]')).toHaveText('Running');
    await expect(popup.getByRole('timer', { name: 'Eyes' })).toHaveText('20:00');
    await expect(popup.getByRole('button', { name: 'Pause' })).toBeVisible();

    // A break takes over the window, and Done there ends it on the page.
    await page.keyboard.press('e');
    await expect(popup.locator('.pip-kicker')).toHaveText('Eye break');
    await popup.getByRole('button', { name: 'Done' }).click();
    await expect(page.getByRole('dialog', { name: /look/i })).toBeHidden({ timeout: 4000 });
    await expect(popup.getByRole('button', { name: 'Pause' })).toBeVisible();
  });

  test('is shown only where the browser has a pop-out window, and never on phones', async ({ page, isMobile }) => {
    await open(page, quiet);
    const supported = await page.evaluate(() => 'documentPictureInPicture' in window);
    const btn = page.getByRole('button', { name: 'Pop out mini timer' });
    if (supported && !isMobile) await expect(btn).toBeVisible();
    else await expect(btn).toBeHidden();
  });
});

test('full screen button toggles full screen', async ({ page, browserName, isMobile }) => {
  test.skip(browserName !== 'chromium' || isMobile, 'Fullscreen API checked in desktop Chromium');
  await open(page, quiet);
  await page.getByRole('button', { name: 'Full screen' }).click();
  await expect(page.getByRole('button', { name: 'Exit full screen' })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Exit full screen' }).click();
  await expect(page.getByRole('button', { name: 'Full screen' })).toHaveAttribute('aria-pressed', 'false');
});

test('one timer only: turning the eye rule off leaves a single body lane', async ({ page }) => {
  await open(page, quiet, '#settings');
  await page.getByRole('combobox', { name: 'Eye rule' }).selectOption('off');
  await expect(page.locator('.field', { hasText: 'Off: no eye breaks' })).toBeVisible();
  await page.getByRole('link', { name: 'Today', exact: true }).click();
  await expect(page.locator('.lane')).toHaveCount(1);
  await expect(page.locator('.lane.body')).toBeVisible();
  await page.getByRole('button', { name: 'Start reminders' }).click();
  await expect(page.locator('.lane.body .time')).toHaveText('20:00');
});

test('the logo blinks only while reminders run', async ({ page }) => {
  await open(page, quiet);
  const blinking = () => page.locator('.brand .logo-lid').evaluate((el) => getComputedStyle(el).animationName);
  expect(await blinking()).toBe('none');
  await page.getByRole('button', { name: 'Start reminders' }).click();
  await expect.poll(blinking).toBe('logo-blink');
  await page.getByRole('button', { name: 'End day' }).click();
  await expect.poll(blinking).toBe('none');
});

test('ring until I respond: the break waits for Start, then counts down', async ({ page }) => {
  await open(page, { settings: { ...quiet.settings, ringUntilAnswered: true, bodyRule: 'off' } });
  await page.getByRole('button', { name: 'Start reminders' }).click();
  await page.clock.fastForward('20:00');
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByText('Ringing until you respond')).toBeVisible({ timeout: 4000 });
  await page.clock.runFor(30_000); // well past the 20 s break: it's still waiting
  await expect(dialog.locator('[data-bind="ov-count"]')).toHaveText('0:20');
  await expect(page).toHaveTitle('🔔 Look far · ergo');
  await dialog.getByRole('button', { name: /Start/ }).click();
  await expect(dialog.getByText('Ringing until you respond')).toBeHidden();
  await page.clock.fastForward('00:05');
  await expect(dialog.locator('[data-bind="ov-count"]')).not.toHaveText('0:20');
  await dialog.getByRole('button', { name: /Done/ }).click();
  await expect(dialog).toBeHidden({ timeout: 4000 });
});

test('Today says when the first reminder comes, then counts down to it', async ({ page }) => {
  await open(page, { settings: { nudges: { posture: { on: true, everyMin: 15 }, snack: { on: false, everyMin: 120 } } } });
  await expect(page.getByText(/First reminder: Posture reset after 15m \(default interval\)\. Then Eye break and Stand up at 20m\./)).toBeVisible();
  await page.getByRole('button', { name: 'Start reminders' }).click();
  await expect(page.getByText(/Next up: Posture reset in 15:00/)).toBeVisible();
  await page.clock.fastForward(60_000);
  await expect(page.getByText(/Next up: Posture reset in 14:/)).toBeVisible();
});

test('Next hour shows every lane on one timeline, with a list version', async ({ page }) => {
  await open(page, { settings: { nudges: { posture: { on: true, everyMin: 15 }, snack: { on: false, everyMin: 120 } } } });
  await expect(page.getByRole('heading', { name: 'Next hour' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Start reminders' }).click();
  await expect(page.getByRole('heading', { name: 'Next hour' })).toBeVisible();
  await expect(page.getByRole('img', { name: /Timeline of your reminders/ })).toBeVisible();
  await page.getByText('Show as list').click();
  await expect(page.getByRole('cell', { name: 'Posture reset' }).first()).toBeVisible();
  await expect(page.getByRole('cell', { name: 'Stand up' }).first()).toBeVisible();
});

test('Next up names only the soonest alert, and joins ones that land together', async ({ page }) => {
  await open(page, { settings: { nudges: { posture: { on: true, everyMin: 15 }, snack: { on: true, everyMin: 120 } } } });
  await page.getByRole('button', { name: 'Start reminders' }).click();
  await expect(page.getByText('Next up: Posture reset in 15:00')).toBeVisible();
  await expect(page.getByText(/Exercise snack in/)).toHaveCount(0);
  await page.locator('[data-nudge="posture"]').click();
  await expect(page.getByText('Next up: Eye break and Stand up in 20:00')).toBeVisible();
});

test('the Next up line can be switched off in Settings', async ({ page }) => {
  await open(page);
  await expect(page.getByText(/First reminder:/)).toBeVisible();
  await page.getByRole('link', { name: 'Settings' }).click();
  await page.getByRole('checkbox', { name: /Next up line/ }).uncheck();
  await page.getByRole('link', { name: 'Today' }).click();
  await expect(page.getByText(/First reminder:/)).toHaveCount(0);
  await page.getByRole('button', { name: 'Start reminders' }).click();
  await expect(page.getByText(/Next up:/)).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Next hour' })).toBeVisible();
});

test('first run explains itself and hides empty stats', async ({ page }) => {
  await open(page, quiet);
  await expect(page.locator('[data-hint="intro"]')).toContainText('look away from the screen');
  await expect(page.locator('[data-hint="intro"]')).toContainText('only fire while ergo is open');
  await expect(page.locator('[data-bind="status"]')).toHaveText('Not started');
  await expect(page.getByRole('heading', { name: 'Today', exact: true })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Break now' }).first()).toBeDisabled();
  await page.getByRole('button', { name: 'Start reminders' }).click();
  await expect(page.getByRole('heading', { name: 'Today', exact: true })).toBeVisible();
});

test('first run offers notifications with context, before Start', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(Notification, 'permission', { get: () => 'default', configurable: true });
  });
  await open(page, quiet);
  await expect(page.locator('.notify-ask')).toContainText('Working in other apps?');
  await page.getByRole('button', { name: 'Start reminders' }).click();
  await expect(page.locator('.notify-ask')).toHaveCount(0);
});

test('the getting-started boxes can be closed, stay closed, and come back from Settings', async ({ page }) => {
  await open(page, quiet);
  await expect(page.locator('[data-hint="intro"]')).toBeVisible();
  await expect(page.locator('[data-hint="first"]')).toContainText('First reminder:');
  await page.locator('[data-hint="intro"]').getByRole('button', { name: 'Dismiss tip' }).click();
  await expect(page.locator('[data-hint="intro"]')).toHaveCount(0);
  await expect(page.locator('[data-hint="first"]')).toBeVisible();
  await page.locator('[data-hint="first"]').getByRole('button', { name: 'Dismiss tip' }).click();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Start reminders' })).toBeVisible();
  await expect(page.locator('[data-hint]')).toHaveCount(0);
  await page.getByRole('link', { name: 'Settings' }).click();
  await page.getByRole('button', { name: 'Show tips again' }).click();
  await page.getByRole('link', { name: 'Today' }).click();
  await expect(page.locator('[data-hint]')).toHaveCount(2);
});

test('extra nudges on Today are labelled switches', async ({ page }) => {
  await open(page, { settings: { nudges: { posture: { on: true, everyMin: 15 }, snack: { on: false, everyMin: 120 } } } });
  const posture = page.getByRole('switch', { name: 'Posture reset' });
  await expect(posture).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByRole('switch', { name: 'Exercise snack' })).toHaveAttribute('aria-checked', 'false');
  await posture.click();
  await expect(page.getByRole('switch', { name: 'Posture reset' })).toHaveAttribute('aria-checked', 'false');
});

test('settings hints are plain text, not info boxes (class clash regression)', async ({ page }) => {
  await open(page, quiet, '#settings');
  const hint = page.locator('.field .hint').first();
  await expect(hint).toBeVisible();
  expect(await hint.evaluate((e) => getComputedStyle(e).borderTopStyle)).toBe('none');
  expect(await hint.evaluate((e) => getComputedStyle(e).display)).toBe('block');
});

test('lane cards say what the timer leads to before starting, and link to the schedule', async ({ page }) => {
  await open(page, quiet);
  await expect(page.locator('.lane.eye [data-bind="sub"]')).toHaveText('until you look away');
  await page.locator('.lane.eye').getByRole('button', { name: /20-20-20/ }).click();
  await expect(page.getByRole('heading', { name: 'Schedule' })).toBeVisible();
});

test('first run asks about a standing desk and sets the body rule', async ({ page }) => {
  await open(page);
  const ask = page.locator('[data-ask="desk"]');
  await expect(ask).toContainText('Do you have a standing desk?');
  // Posture reset is off by default, so the first reminder is the eye break and stand cue together.
  await expect(page.getByText(/First reminder: Eye break and Stand up after 20m\./)).toBeVisible();
  await ask.getByRole('button', { name: /^No/ }).click();
  await expect(ask).toHaveCount(0);
  await expect(page.locator('.lane.body')).toContainText('Every 20 min of sitting, walk 2 min');
  await expect(page.getByText(/First reminder: Eye break and Move break after 20m\./)).toBeVisible();
  await page.reload();
  await expect(page.locator('[data-ask="desk"]')).toHaveCount(0);
});

test('the desk question stays away once a body rule is picked in Settings', async ({ page }) => {
  await open(page, quiet, '#settings');
  await page.getByLabel('Body rule').selectOption('walk-5-30');
  await page.getByLabel('Body rule').selectOption('20-8-2');
  await page.getByRole('link', { name: 'Today' }).click();
  await expect(page.getByRole('button', { name: 'Start reminders' })).toBeVisible();
  await expect(page.locator('[data-ask="desk"]')).toHaveCount(0);
});
