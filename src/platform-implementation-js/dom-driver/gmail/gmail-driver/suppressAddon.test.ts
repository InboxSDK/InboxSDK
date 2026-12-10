import fs from 'fs';
import path from 'path';
import postcss from 'postcss';
import kefirStopper from 'kefir-stopper';
import suppressAddon from './suppressAddon';
import type GmailDriver from '../gmail-driver';

const gmailCssPath = path.resolve(__dirname, '../../../style/gmail.css');

async function flush() {
  await new Promise((resolve) => setTimeout(resolve, 25));
}

function createCompanionContainer() {
  const container = document.createElement('div');
  container.className = 'brC-aT5-aOt-Jw';
  const inner = document.createElement('div');
  inner.className = 'brC-aT5-aOt-bsf-Jw';
  const tablist = document.createElement('div');
  tablist.className = 'brC-bsf-aT5-aOt';
  tablist.setAttribute('role', 'tablist');
  inner.appendChild(tablist);
  container.appendChild(inner);
  document.body.appendChild(container);
  return { container, tablist };
}

function createRailTab(options: {
  label?: string;
  tooltip?: string;
  role?: string | null;
  active?: boolean;
}) {
  const tab = document.createElement('div');
  tab.className = options.active
    ? 'bse-bvF-I aT5-aOt-I aT5-aOt-I-KO'
    : 'bse-bvF-I aT5-aOt-I';
  if (options.role !== null) {
    tab.setAttribute('role', options.role ?? 'tab');
  }
  tab.setAttribute('style', 'user-select: none;');
  tab.setAttribute('aria-selected', options.active ? 'true' : 'false');
  if (options.label != null) {
    tab.setAttribute('aria-label', options.label);
  }
  if (options.tooltip != null) {
    tab.setAttribute('data-tooltip', options.tooltip);
  }
  return tab;
}

function createOverflowMenu(
  items: Array<{ label?: string; ariaLabel?: string }>,
) {
  const menu = document.createElement('div');
  menu.className = 'aT5-aOt-M aT5-aOt-M-ayU';
  menu.setAttribute('role', 'menu');
  menu.setAttribute('aria-haspopup', 'true');

  const menuItems = items.map((item) => {
    const el = document.createElement('div');
    el.className = 'brC-oH-M-J8';
    el.setAttribute('role', 'menuitemradio');
    el.setAttribute('aria-hidden', 'false');
    el.setAttribute('aria-checked', 'false');
    el.setAttribute('style', 'user-select: none;');
    if (item.ariaLabel != null) {
      el.setAttribute('aria-label', item.ariaLabel);
    }

    const icon = document.createElement('div');
    icon.className = 'brC-oH-M-J8-JX';
    el.appendChild(icon);

    const text = document.createElement('div');
    text.className = 'brC-oH-M-J8-Jz';
    if (item.label != null) {
      text.textContent = item.label;
    }
    el.appendChild(text);

    menu.appendChild(el);
    return el;
  });

  return { menu, menuItems };
}

function createDriver(container: HTMLElement | null) {
  const stopper = kefirStopper();
  const loggerError = jest.fn();
  const driver = {
    elementGetter: {
      getCompanionSidebarIconContainerElement: () => container,
    },
    getStopper: () => stopper,
    getLogger: () => ({
      error: loggerError,
    }),
  } as unknown as GmailDriver;

  return { driver, stopper, loggerError };
}

describe('suppressAddon', () => {
  let stoppers: Array<ReturnType<typeof kefirStopper>> = [];

  beforeEach(() => {
    document.head.innerHTML = '';
    document.body.innerHTML = '';
    const root = postcss.parse(fs.readFileSync(gmailCssPath, 'utf8'));
    const matchingRules: string[] = [];
    root.walkRules((rule) => {
      if (
        rule.selector.includes('.inboxsdk__suppressed_addon') &&
        !rule.selector.includes(':local(')
      ) {
        matchingRules.push(rule.toString());
      }
    });
    const styleEl = document.createElement('style');
    styleEl.textContent = matchingRules.join('\n');
    document.head.appendChild(styleEl);
    stoppers = [];
  });

  afterEach(() => {
    stoppers.forEach((stopper) => stopper.destroy());
    document.head.innerHTML = '';
    document.body.innerHTML = '';
  });

  test('keeps suppressed rail tab hidden across shrink/grow style resets while leaving other tabs visible', async () => {
    const { container, tablist } = createCompanionContainer();
    const calendarTab = createRailTab({ label: 'Calendar' });
    const streakTab = createRailTab({ label: 'Streak' });
    const getAddonsTab = createRailTab({ label: 'Get Add-ons' });
    tablist.append(calendarTab, streakTab, getAddonsTab);

    const { driver, stopper, loggerError } = createDriver(container);
    stoppers.push(stopper);

    suppressAddon(driver, 'Streak');
    await flush();

    expect(getComputedStyle(streakTab).display).toBe('none');
    expect(getComputedStyle(calendarTab).display).not.toBe('none');
    expect(getComputedStyle(getAddonsTab).display).not.toBe('none');

    streakTab.setAttribute('style', 'user-select: none; display: none;');
    streakTab.setAttribute('aria-hidden', 'true');
    await flush();

    streakTab.style.display = '';
    streakTab.setAttribute('aria-hidden', 'false');
    await flush();

    // jsdom's getComputedStyle ignores !important precedence over inline style,
    // so assert the computed !important priority directly alongside display: none.
    expect(getComputedStyle(streakTab).display).toBe('none');
    expect(getComputedStyle(streakTab).getPropertyPriority('display')).toBe(
      'important',
    );
    expect(getComputedStyle(calendarTab).display).not.toBe('none');
    expect(getComputedStyle(getAddonsTab).display).not.toBe('none');
    expect(loggerError).not.toHaveBeenCalled();
  });

  test('clicks an active rail tab once to close it and does not click again on later attribute mutations', async () => {
    const { container, tablist } = createCompanionContainer();
    const streakTab = createRailTab({ label: 'Streak', active: true });
    const clickHandler = jest.fn();
    streakTab.addEventListener('click', clickHandler);
    tablist.appendChild(streakTab);

    const { driver, stopper } = createDriver(container);
    stoppers.push(stopper);

    suppressAddon(driver, 'Streak');
    await flush();

    expect(clickHandler).toHaveBeenCalledTimes(1);
    expect(getComputedStyle(streakTab).display).toBe('none');

    streakTab.setAttribute('aria-label', 'Streak');
    streakTab.setAttribute('data-tooltip', 'Streak');
    streakTab.setAttribute('role', 'tab');
    await flush();

    expect(clickHandler).toHaveBeenCalledTimes(1);
    expect(getComputedStyle(streakTab).display).toBe('none');
  });

  test('suppresses rail tabs that receive role and aria-label or data-tooltip via late attribute mutations', async () => {
    const { container, tablist } = createCompanionContainer();
    const { driver, stopper } = createDriver(container);
    stoppers.push(stopper);

    suppressAddon(driver, 'Streak');
    await flush();

    const lateAriaLabelTab = createRailTab({});
    const lateTooltipTab = createRailTab({ role: null });
    tablist.append(lateAriaLabelTab, lateTooltipTab);
    await flush();

    expect(getComputedStyle(lateAriaLabelTab).display).not.toBe('none');
    expect(getComputedStyle(lateTooltipTab).display).not.toBe('none');

    lateAriaLabelTab.setAttribute('aria-label', 'Streak');
    lateTooltipTab.setAttribute('role', 'tab');
    await flush();

    expect(getComputedStyle(lateAriaLabelTab).display).toBe('none');
    expect(getComputedStyle(lateTooltipTab).display).not.toBe('none');

    lateTooltipTab.setAttribute('data-tooltip', 'Streak');
    await flush();

    expect(getComputedStyle(lateTooltipTab).display).toBe('none');
  });

  test('hides matching items in lazily added overflow menus, across style resets, for later-added items, and for pre-existing menus', async () => {
    const { container } = createCompanionContainer();

    const existingMenu = createOverflowMenu([
      { label: 'Streak' },
      { label: 'Get Add-ons' },
    ]);
    document.body.appendChild(existingMenu.menu);

    const { driver, stopper, loggerError } = createDriver(container);
    stoppers.push(stopper);

    suppressAddon(driver, 'Streak');
    await flush();

    expect(getComputedStyle(existingMenu.menuItems[0]).display).toBe('none');
    expect(getComputedStyle(existingMenu.menuItems[1]).display).not.toBe(
      'none',
    );

    const lazyMenu = createOverflowMenu([
      { label: 'Streak' },
      { label: 'Slack' },
      { label: 'Get Add-ons' },
    ]);
    document.body.appendChild(lazyMenu.menu);
    await flush();

    const [streakItem, slackItem, getAddonsItem] = lazyMenu.menuItems;
    expect(getComputedStyle(streakItem).display).toBe('none');
    expect(getComputedStyle(slackItem).display).not.toBe('none');
    expect(getComputedStyle(getAddonsItem).display).not.toBe('none');

    streakItem.style.display = 'none';
    streakItem.setAttribute('aria-hidden', 'true');
    await flush();

    streakItem.style.display = '';
    streakItem.setAttribute('aria-hidden', 'false');
    await flush();

    expect(getComputedStyle(streakItem).display).toBe('none');
    expect(getComputedStyle(streakItem).getPropertyPriority('display')).toBe(
      'important',
    );

    const lateItem = document.createElement('div');
    lateItem.className = 'brC-oH-M-J8';
    lateItem.setAttribute('role', 'menuitemradio');
    const lateItemText = document.createElement('div');
    lateItemText.className = 'brC-oH-M-J8-Jz';
    lateItem.appendChild(lateItemText);
    lazyMenu.menu.appendChild(lateItem);
    await flush();

    expect(getComputedStyle(lateItem).display).not.toBe('none');

    lateItemText.textContent = 'Streak';
    await flush();

    expect(getComputedStyle(lateItem).display).toBe('none');
    expect(getComputedStyle(slackItem).display).not.toBe('none');
    expect(getComputedStyle(getAddonsItem).display).not.toBe('none');
    expect(loggerError).not.toHaveBeenCalled();
  });

  test('stops suppressing newly added rail tabs and overflow menu items after stopper destroys', async () => {
    const { container, tablist } = createCompanionContainer();
    const initialMenu = createOverflowMenu([{ label: 'Get Add-ons' }]);
    document.body.appendChild(initialMenu.menu);

    const { driver, stopper } = createDriver(container);
    stoppers.push(stopper);

    suppressAddon(driver, 'Streak');
    await flush();

    stopper.destroy();
    await flush();

    const postStopTab = createRailTab({ label: 'Streak' });
    tablist.appendChild(postStopTab);

    const postStopItem = document.createElement('div');
    postStopItem.className = 'brC-oH-M-J8';
    postStopItem.setAttribute('role', 'menuitemradio');
    const postStopItemText = document.createElement('div');
    postStopItemText.className = 'brC-oH-M-J8-Jz';
    postStopItemText.textContent = 'Streak';
    postStopItem.appendChild(postStopItemText);
    initialMenu.menu.appendChild(postStopItem);

    const postStopMenu = createOverflowMenu([{ label: 'Streak' }]);
    document.body.appendChild(postStopMenu.menu);
    await flush();

    expect(getComputedStyle(postStopTab).display).not.toBe('none');
    expect(getComputedStyle(postStopItem).display).not.toBe('none');
    expect(getComputedStyle(postStopMenu.menuItems[0]).display).not.toBe(
      'none',
    );
  });
});
