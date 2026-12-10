import * as Kefir from 'kefir';
import type GmailDriver from '../gmail-driver';
import { simulateClick } from '../../../lib/dom/simulate-mouse-event';
import makeElementChildStream from '../../../lib/dom/make-element-child-stream';
import makeMutationObserverStream from '../../../lib/dom/make-mutation-observer-stream';
import waitFor from '../../../lib/stream-wait-for';

const SUPPRESSED_ADDON_CLASS = 'inboxsdk__suppressed_addon';
const ACTIVE_ADDON_TAB_SELECTOR = [
  '.J-KU-KO', // old pre-2018-07-30 classname?
  '.bse-bvF-I-KO', // old pre-2018-10-15 classname?
  '.aT5-aOt-I-KO',
].join(', ');

export default function suppressAddon(driver: GmailDriver, addonTitle: string) {
  waitFor(() => driver.elementGetter.getCompanionSidebarIconContainerElement())
    .map((iconContainerElement) => {
      // .J-KU-Jg is pre-2018-07-30 element?
      const elementToWatch = iconContainerElement.querySelector(
        '.J-KU-Jg, [role=tablist], .brC-bsf-aT5-aOt',
      );
      if (!elementToWatch) {
        driver
          .getLogger()
          .error(
            new Error(
              '_waitForAddonTitleAndSuppress: elementToWatch not found',
            ),
          );
        return null;
      }
      return elementToWatch instanceof HTMLElement ? elementToWatch : null;
    })
    .filter((el): el is HTMLElement => el != null)
    .flatMap((elementToWatch) =>
      Kefir.merge([
        makeElementChildStream(elementToWatch).map(({ el }) => el),
        makeMutationObserverStream(elementToWatch, {
          attributes: true,
          subtree: true,
          attributeFilter: ['role', 'aria-label', 'data-tooltip'],
        })
          .map((mutation) => mutation.target)
          .filter(
            (target): target is HTMLElement =>
              target instanceof HTMLElement &&
              target.parentElement === elementToWatch,
          ),
      ]),
    )
    .filter(
      (el) =>
        el.getAttribute('role') === 'tab' &&
        (el.getAttribute('data-tooltip') || el.getAttribute('aria-label')) ===
          addonTitle,
    )
    .takeUntilBy(driver.getStopper())
    .onValue((el) => {
      if (el.classList.contains(SUPPRESSED_ADDON_CLASS)) {
        return;
      }
      if (el.matches(ACTIVE_ADDON_TAB_SELECTOR)) {
        simulateClick(el);
      }

      el.classList.add(SUPPRESSED_ADDON_CLASS);
    })
    .onError((err) => {
      driver.getLogger().error(err, 'error in suppressAddon');
    });

  makeElementChildStream(document.body)
    .filter(({ el }) => el.matches('.aT5-aOt-M[role="menu"]'))
    .flatMap(({ el: menu, removalStream }) =>
      Kefir.merge([
        makeElementChildStream(menu).map(({ el }) => el),
        makeMutationObserverStream(menu, {
          childList: true,
          subtree: true,
          characterData: true,
          attributes: true,
          attributeFilter: ['role', 'aria-label'],
        })
          .map((mutation) => {
            let node: Node | null = mutation.target;
            while (node && node.parentNode !== menu) {
              node = node.parentNode;
            }
            return node;
          })
          .filter((node): node is HTMLElement => node instanceof HTMLElement),
      ]).takeUntilBy(removalStream),
    )
    .filter(
      (el) =>
        el.getAttribute('role') === 'menuitemradio' &&
        (el.getAttribute('aria-label') || el.textContent?.trim()) ===
          addonTitle,
    )
    .takeUntilBy(driver.getStopper())
    .onValue((el) => {
      el.classList.add(SUPPRESSED_ADDON_CLASS);
    })
    .onError((err) => {
      driver.getLogger().error(err, 'error in suppressAddon');
    });
}
