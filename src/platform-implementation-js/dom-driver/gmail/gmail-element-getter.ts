import * as Kefir from 'kefir';
import makeElementChildStream, {
  ElementWithLifetime,
} from '../../lib/dom/make-element-child-stream';
import waitForGmailModeToSettle from './gmail-element-getter/wait-for-gmail-mode-to-settle';

import getMainContentElementChangedStream from './gmail-element-getter/get-main-content-element-changed-stream';
import isIntegratedViewGmail from './gmail-driver/isIntegratedViewGmail';
import Logger from '../../lib/logger';
import waitFor from '../../lib/wait-for';
import type GmailDriver from './gmail-driver';

/**
 * Class on the companion sidebar's outer wrapper before the 2024-11-07 Gmail
 * update, when the wrapper and the content container were the same element.
 */
const COMPANION_SIDEBAR_LEGACY_WRAPPER_CLASS = 'bq9';

/**
 * Class on the companion sidebar's outer wrapper in the layout Gmail shipped
 * 2024-11-07, which moved the sidebar icons to the right of the panel. Absent
 * on older layouts, which use {@link COMPANION_SIDEBAR_LEGACY_WRAPPER_CLASS}.
 */
export const COMPANION_SIDEBAR_PANEL_WRAPPER_CLASS = 'WN9Ejb';

/** Outer flex container for the mole strip (spacers + mole area). Lazily created by Gmail. */
export const MOLE_CONTAINER_SELECTOR = 'div.dw';

/** The element compose windows and moles are appended to. */
export const MOLE_PARENT_SELECTOR = `${MOLE_CONTAINER_SELECTOR} .nH > .nH > .no`;

// TODO Figure out if these functions can and should be able to return null
/**
 * Reads Gmail's page-level chrome. Owned by {@link GmailDriver} as
 * `driver.elementGetter`, so its lookups can move onto the driver's selector
 * registry.
 */
export default class GmailElementGetter {
  /** Supplies the selector registry the lookups resolve through. */
  readonly #driver: GmailDriver;

  #appMenuAsync?: Promise<HTMLElement | undefined>;
  #mainContentElementChangedStream?: Kefir.Observable<HTMLElement, never>;

  constructor(driver: GmailDriver) {
    this.#driver = driver;
  }

  getActiveMoreMenu(): HTMLElement | null {
    const elements = this.#driver.selectors.querySelectorAllByKey(
      document,
      'toolbar.moreMenus',
    );

    for (let ii = 0; ii < elements.length; ii++) {
      if (elements[ii].style.display !== 'none') {
        return elements[ii];
      }
    }

    return null;
  }

  getAddonSidebarContainerElement(): HTMLElement | null {
    return this.#driver.selectors.querySelectorByKey(
      document,
      'companionSidebar.legacyAddonSidebar',
    );
  }

  getCompanionSidebarColumnElement(): HTMLElement | null {
    return this.#driver.selectors.querySelectorByKey(
      document,
      'companionSidebar.column',
    );
  }

  getCompanionSidebarContentContainerElement(): HTMLElement | null {
    return this.#driver.selectors.querySelectorByKey(
      document,
      'companionSidebar.panel',
    );
  }

  getCompanionSidebarIconContainerElement(): HTMLElement | null {
    return this.#driver.selectors.querySelectorByKey(
      document,
      'companionSidebar.iconRail',
    );
  }

  /**
   * The wrapper Google's own companions (Calendar, Keep, Tasks, Contacts) and
   * SDK content panels both render their body inside. Gmail hides it with
   * `display: none` rather than removing it when nothing is open.
   *
   * @param contentContainerEl pass this when you already hold the content
   * container, so the wrapper is derived from that same element.
   */
  getCompanionSidebarOuterWrapperElement(
    contentContainerEl?: HTMLElement | null,
  ): HTMLElement | null {
    const companionSidebarContentContainerEl =
      contentContainerEl ?? this.getCompanionSidebarContentContainerElement();
    if (!companionSidebarContentContainerEl) return null;
    // TODO: Once the changes to the GMail DOM have been entirely ramped, drop
    // the ternary here and always get the parentElement. (Jun 20, 2018)
    return companionSidebarContentContainerEl.classList.contains(
      COMPANION_SIDEBAR_LEGACY_WRAPPER_CLASS,
    )
      ? companionSidebarContentContainerEl
      : companionSidebarContentContainerEl.parentElement;
  }

  getComposeButton(): HTMLElement | null {
    if (isIntegratedViewGmail(this.#driver.selectors)) {
      return this.#driver.selectors.querySelectorByKey(
        document,
        'leftNav.composeButtonIntegrated',
      );
    }
    return this.#driver.selectors.querySelectorByKey(
      document,
      'leftNav.composeButton',
    );
  }

  getComposeWindowContainer(): HTMLElement | null {
    return document.querySelector(MOLE_PARENT_SELECTOR);
  }

  getContentSectionElement(): HTMLElement | undefined | null {
    // New method for finding the content section element that also supports
    // Gmail integrated view. Use it if we're in Gmail integrated view.
    // Otherwise, use the old method, but log a warning if the old method
    // finds something different than the old method, so that way we can
    // figure out if it's okay to swap over.
    const el = this.#driver.selectors.querySelectorByKey(
      document,
      'page.contentSection',
    );

    if (isIntegratedViewGmail(this.#driver.selectors)) {
      return el;
    } else {
      const leftNavContainer = this.getLeftNavContainerElement();
      // Other extensions can insert their own elements into this container
      // before Gmail's content section, so take the first Gmail (.nH) child.
      const oldMethodEl = leftNavContainer
        ? (Array.from(leftNavContainer.nextElementSibling!.children).find(
            (child) => child.classList.contains('nH'),
          ) as HTMLElement | undefined) ?? null
        : null;
      if (el !== oldMethodEl) {
        Logger.error(
          new Error(
            'getContentSectionElement old and new method inconsistency',
          ),
          {
            elClassName: el?.className,
            oldMethodClassName: oldMethodEl?.className,
          },
        );
      }
      return oldMethodEl;
    }
  }

  getFullscreenComposeWindowContainer(): HTMLElement | null {
    return this.#driver.selectors.querySelectorByKey(
      document,
      'compose.fullscreenContainer',
    );
  }

  getFullscreenComposeWindowContainerStream(): Kefir.Observable<
    ElementWithLifetime,
    never
  > {
    if (!document.body) throw new Error();
    return (
      makeElementChildStream(document.body)
        .filter(({ el }) => el.classList.contains('aSs'))
        .flatMap(({ el, removalStream }) =>
          makeElementChildStream(el).takeUntilBy(removalStream),
        )
        .filter(({ el }) => el.classList.contains('aSt'))
        // Assume that only one element will come through and will never be removed from the page.
        .take(1)
        .map(({ el }) => ({ el, removalStream: Kefir.never() }))
        .toProperty()
    );
  }

  getGtalkButtons(): HTMLElement | null {
    return this.#driver.selectors.querySelectorByKey(
      document,
      'leftNav.gtalkButtons',
    );
  }

  getLeftNavContainerElement(): HTMLElement | null {
    if (this.getAppMenu()) {
      const appMenuContainer = this.getAppMenuContainer();
      return appMenuContainer
        ? this.#driver.selectors.querySelectorByKey(
            appMenuContainer,
            'leftNav.collapsiblePanelInAppMenu',
          )
        : null;
    }
    if (isIntegratedViewGmail(this.#driver.selectors)) {
      return this.#driver.selectors.querySelectorByKey(
        document,
        'leftNav.collapsiblePanelIntegrated',
      );
    }
    return this.#driver.selectors.querySelectorByKey(document, 'leftNav.root');
  }

  getLeftNavHeightElement(): HTMLElement | null {
    return this.#driver.selectors.querySelectorByKey(document, 'leftNav.root');
  }

  getMainContentBodyContainerElement(): HTMLElement | null {
    return this.#driver.selectors.querySelectorByKey(
      document,
      'page.mainContentBody',
    );
  }

  getMainContentContainer(): HTMLElement | null {
    // This method used to just look for the div[role=main] element and then
    // return its parent, but it turns out the Contacts page does not set
    // role=main.
    return this.#driver.selectors.querySelectorByKey(
      document,
      'page.mainContentContainer',
    );
  }

  getMainContentElementChangedStream(): Kefir.Observable<HTMLElement, never> {
    return (this.#mainContentElementChangedStream ??=
      getMainContentElementChangedStream(this));
  }

  /**
   * This method checks whether we should use the old InboxSDK style of adding nav items
   * inline among Gmail's nav items (as opposed to the newer style where we put our nav items
   * in their own sections at the bottom of the leftnav).
   */
  shouldAddNavItemsInline(): boolean {
    if (isIntegratedViewGmail(this.#driver.selectors)) {
      return true;
    }

    const leftNavElement = document.querySelector(
      '.aeN[role=navigation], .aeN [role=navigation]',
    );
    if (!leftNavElement) {
      throw new Error('shouldAddNavItemsInline failed to find leftNavElement');
    }

    // leftNavElement classnames depending on gmail chat & meet settings:

    // Collapsed gets .bhZ class added
    //  div.aeN.WR.nH.oy8Mbf.nn (chat off, google meet off)
    //  div.aeN.WR.BaIAZe.anZ.nH.oy8Mbf.nn (chat off, google meet on)
    //  div.aeN.WR.anZ.nH.oy8Mbf.nn (google chat on left, google meet on/off)
    //  div.aeN.WR.ahu.nH.oy8Mbf.nn (google chat on right, google meet on/off)

    if (leftNavElement.classList.contains('aZ6')) {
      return true;
    } else {
      return false;
    }
  }

  getAppMenuAsync(): Promise<HTMLElement | undefined> {
    return (this.#appMenuAsync ??= this.#findAppMenuAsync());
  }

  async #findAppMenuAsync(): Promise<HTMLElement | undefined> {
    if (!this.isStandalone()) {
      await this.waitForGmailModeToSettle();

      try {
        const element = await waitFor(() =>
          this.#driver.selectors.querySelectorByKey(
            document,
            'leftNav.appMenuOrNavMenuFallback',
          ),
        );

        if (!this.getAppMenu()) {
          return;
        }

        return element;
      } catch (e) {
        Logger.error(e);
      }
    }
  }

  getAppBurgerMenu() {
    return this.#driver.selectors.querySelectorByKey(
      document,
      'appMenu.burgerButton',
    );
  }

  isAppBurgerMenuOpen() {
    return this.getAppBurgerMenu()?.getAttribute('aria-expanded') === 'true';
  }

  getAppMenuContainer() {
    return this.#driver.selectors.querySelectorByKey(
      document,
      'appMenu.container',
    );
  }

  getAppMenu() {
    return this.#driver.selectors.querySelectorByKey(
      document,
      'leftNav.appMenu',
    );
  }

  getAppHeader() {
    return this.#driver.selectors.querySelectorByKey(
      document,
      'appMenu.header',
    );
  }

  getSeparateSectionNavItemMenuInjectionContainer(): HTMLElement | null {
    return this.#driver.selectors.querySelectorByKey(document, 'leftNav.root');
  }

  getSameSectionNavItemMenuInjectionContainer(): HTMLElement | null {
    if (isIntegratedViewGmail(this.#driver.selectors)) {
      return this.#driver.selectors.querySelectorByKey(
        document,
        'leftNav.nativeItemListIntegrated',
      );
    } else {
      return this.#driver.selectors.querySelectorByKey(
        document,
        'leftNav.nativeItemList',
      );
    }
  }

  getScrollContainer(): HTMLElement | null {
    return this.#driver.selectors.querySelectorByKey(
      document,
      'page.scrollContainer',
    );
  }

  getSearchInput(): HTMLInputElement | null {
    return this.#driver.selectors.querySelectorByKey(
      document,
      'search.input',
    ) as HTMLInputElement | null;
  }

  getSearchSuggestionsBoxParent(): HTMLElement | null {
    return this.#driver.selectors.querySelectorByKey(
      document,
      'search.suggestionsBoxParent',
    );
  }

  getThreadBackButton(): HTMLElement | null {
    let toolbarElement;
    try {
      toolbarElement = this.getToolbarElement();
    } catch (err) {
      return null;
    }

    return this.#driver.selectors.querySelectorByKey(
      toolbarElement,
      'toolbar.backButton',
    );
  }

  getThreadContainerElement(): HTMLElement | null {
    return this.#driver.selectors.querySelectorByKey(
      document,
      'threadView.container',
    );
  }

  getPreviewPaneContainerElement(): HTMLElement | null {
    // This element is always present in thread lists, but it only has contents
    // when in preview pane mode. We want to monitor it in either case
    // because the user could switch into preview pane mode.
    return this.#driver.selectors.querySelectorByKey(
      document,
      'routeView.previewPaneContainer',
    );
  }

  getToolbarElement(): HTMLElement {
    return this.#driver.selectors.querySelectorByKeyOrFail(
      document,
      'toolbar.pageToolbar',
    );
  }

  getTopAccountContainer(): HTMLElement | null {
    return this.#driver.selectors.querySelectorByKey(
      document,
      'header.accountContainer',
    );
  }

  isGplusEnabled(): boolean {
    const topAccountContainer = this.getTopAccountContainer();
    if (!topAccountContainer) {
      return false;
    }

    return (
      topAccountContainer.querySelectorAll(
        'a[href*="https://plus"][href*="upgrade"]',
      ).length === 0
    );
  }

  /** @deprecated this doesn't include Gmail themes where the frame is dark and the body is not. Use Global.gmailTheme instead */
  isDarkTheme(): boolean {
    return document.body.classList.contains('inboxsdk__gmail_dark_theme');
  }

  isStandalone(): boolean {
    return this.isStandaloneComposeWindow() || this.isStandaloneThreadWindow();
  }

  isStandaloneComposeWindow(): boolean {
    return (
      document.body.classList.contains('xE') &&
      document.body.classList.contains('xp')
    );
  }

  isStandaloneThreadWindow(): boolean {
    return (
      document.body.classList.contains('aAU') &&
      document.body.classList.contains('xE') &&
      document.body.classList.contains('Su')
    );
  }

  /** Was `StandaloneCompose.getComposeWindowContainer` before this became a class. */
  getStandaloneComposeWindowContainer(): HTMLElement | null {
    return this.#driver.selectors.querySelectorByKey(document, 'page.main');
  }

  waitForGmailModeToSettle(): Promise<void> {
    return waitForGmailModeToSettle().toPromise();
  }
}
