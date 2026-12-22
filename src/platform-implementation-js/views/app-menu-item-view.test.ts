import Kefir from 'kefir';
import delay from 'pdelay';
import { AppMenuItemView } from './app-menu-item-view';
import { GmailAppMenuItemView } from '../dom-driver/gmail/views/gmail-app-menu-item-view';
import { CollapsiblePanelView } from './collapsible-panel-view';
import type GmailDriver from '../dom-driver/gmail/gmail-driver';
import SelectorRegistry from '../lib/dom/selectorRegistry';
import type { AppMenuItemDescriptor } from '../namespaces/app-menu';

function makeAppMenu() {
  document.body.innerHTML = `
    <div class="aqk aql bkL">
      <div class="Xa XJ apV"><div class="V6 CL"></div></div>
      <div class="Xa XT"><div class="V6 CL"></div></div>
      <div class="aqn aIH apV"></div>
    </div>`;
  return {
    container: document.querySelector<HTMLElement>('.aqk')!,
    mailItem: document.querySelector<HTMLElement>('.Xa.XJ')!,
    meetIcon: document.querySelector<HTMLElement>('.Xa.XT .V6')!,
    mailPanel: document.querySelector<HTMLElement>('.aqn.aIH')!,
  };
}

test('the route that is current when the first item is added activates Mail', async () => {
  const { container, mailItem, mailPanel } = makeAppMenu();
  const inboxRoute = {
    getRouteID: () => 'inbox',
    getRouteType: () => 'LIST',
  };
  const descriptor = {
    name: 'Test',
    isRouteActive: () => false,
  } as unknown as AppMenuItemDescriptor;
  const driver = {
    addAppMenuItem: async () => ({
      menuItemDescriptor: descriptor,
      element: document.createElement('div'),
      on: jest.fn(),
    }),
    getRouteViewDriverStream: () => Kefir.constant(inboxRoute),
    selectors: new SelectorRegistry(),
    elementGetter: {
      getAppMenuAsync: () => Promise.resolve(container),
      getAppMenuContainer: () => container,
      getAppMenu: () => container,
    },
  } as unknown as GmailDriver;

  new AppMenuItemView(driver, descriptor);
  await delay(0);

  expect(mailItem.classList).toContain(
    GmailAppMenuItemView.elementCss.SDK_ACTIVE,
  );
  expect(mailPanel.classList).toContain(
    CollapsiblePanelView.elementCss.SDK_ACTIVE,
  );
});

/**
 * Loads a fresh copy of the view module, so its page-wide state starts empty.
 */
function loadAppMenuItemView(): typeof AppMenuItemView {
  let view!: typeof AppMenuItemView;
  jest.isolateModules(() => {
    view = require('./app-menu-item-view').AppMenuItemView;
  });
  return view;
}

/**
 * Adds an app menu item whose route is current at startup, with a panel.
 * Gmail still shows the Mail panel, as it does after a reload on the item's route.
 */
async function addActiveItemWithPanel() {
  const { container, mailItem, meetIcon, mailPanel } = makeAppMenu();
  const IsolatedAppMenuItemView = loadAppMenuItemView();
  const descriptor = {
    name: 'Test',
    isRouteActive: () => true,
  } as unknown as AppMenuItemDescriptor;
  const customRoute = {
    getRouteID: () => 'custom',
    getRouteType: () => 'CUSTOM',
  };
  const driver = {
    addAppMenuItem: async () => {
      const element = document.createElement('div');
      element.className = 'Xa inboxsdk__appMenuItem';
      container.insertBefore(element, mailPanel);
      return { menuItemDescriptor: descriptor, element, on: jest.fn() };
    },
    getRouteViewDriverStream: () => Kefir.constant(customRoute),
    selectors: new SelectorRegistry(),
    elementGetter: {
      getAppMenuAsync: () => Promise.resolve(container),
      getAppMenuContainer: () => container,
      getAppMenu: () => container,
      isAppBurgerMenuOpen: () => true,
      isStandalone: () => false,
      isDarkTheme: () => false,
    },
  } as unknown as GmailDriver;

  const view = new IsolatedAppMenuItemView(driver, descriptor);
  const panel = await view.addCollapsiblePanel({});
  await delay(0);

  return { mailItem, meetIcon, mailPanel, panel: panel!.element };
}

/**
 * The Mail panel gets only Gmail's active class, so `getActivePanel` does not
 * find it.
 */
function showMailPanelInsteadOf(panel: HTMLElement, mailPanel: HTMLElement) {
  const { ACTIVE, SDK_ACTIVE } = CollapsiblePanelView.elementCss;
  panel.classList.remove(ACTIVE, SDK_ACTIVE);
  mailPanel.classList.add(ACTIVE);
}

test('a panel added to the active item replaces the Mail panel', async () => {
  const { mailPanel, panel } = await addActiveItemWithPanel();

  expect(panel.classList).toContain(CollapsiblePanelView.elementCss.ACTIVE);
  expect(mailPanel.classList).not.toContain(
    CollapsiblePanelView.elementCss.ACTIVE,
  );
});

test('leaving a menu item shows only the active item panel', async () => {
  const { mailItem, mailPanel, panel } = await addActiveItemWithPanel();
  const { ACTIVE } = CollapsiblePanelView.elementCss;
  showMailPanelInsteadOf(panel, mailPanel);

  mailItem.dispatchEvent(
    new MouseEvent('mouseleave', { relatedTarget: document.body }),
  );
  await delay(0);

  expect(panel.classList).toContain(ACTIVE);
  expect(mailPanel.classList).not.toContain(ACTIVE);
});

test('hovering a menu item without a panel shows only the active item panel', async () => {
  const { meetIcon, mailPanel, panel } = await addActiveItemWithPanel();
  const { ACTIVE } = CollapsiblePanelView.elementCss;
  showMailPanelInsteadOf(panel, mailPanel);

  meetIcon.dispatchEvent(new MouseEvent('mouseenter'));
  await delay(0);

  expect(panel.classList).toContain(ACTIVE);
  expect(mailPanel.classList).not.toContain(ACTIVE);
});
