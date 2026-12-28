import Kefir from 'kefir';
import { GmailAppMenuItemView } from './gmail-app-menu-item-view';
import SelectorRegistry from '../../../lib/dom/selectorRegistry';
import type GmailDriver from '../gmail-driver';
import type { SelectorOverrides } from '../selectors';

function makeItem(overrides?: SelectorOverrides) {
  const driver = {
    selectors: new SelectorRegistry({ overrides }),
    elementGetter: { isDarkTheme: () => false },
    getStopper: () => Kefir.never(),
  } as unknown as GmailDriver;

  const view = new GmailAppMenuItemView(driver, {
    name: 'Streak',
    iconClassName: 'custom',
    isRouteActive: () => false,
  });

  return {
    item: view.element,
    icon: view.element.querySelector('[role=link]'),
    heading: view.element.querySelector('[role=heading]'),
  };
}

test('a published override changes the classes the item is built with', () => {
  const { item, icon, heading } = makeItem({
    'appMenu.item': ['.Xa.brand-new'],
    'appMenu.itemIcon': ['.V6.CL.brand-new'],
    'appMenu.itemHeading': ['.apW.brand-new'],
  });

  expect(item.className).toBe('Xa brand-new inboxsdk__appMenuItem');
  expect(icon?.className).toBe('V6 CL brand-new custom');
  expect(heading?.className).toBe('apW brand-new');
});
