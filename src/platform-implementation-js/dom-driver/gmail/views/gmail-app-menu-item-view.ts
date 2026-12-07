import { AppMenuItemDescriptor } from '../../../namespaces/app-menu';
import GmailDriver from '../gmail-driver';
import TypedEventEmitter from 'typed-emitter';
import { EventEmitter } from 'events';
import cx from 'classnames';
import { stylesStream } from '../gmail-driver/track-gmail-styles';
import isEqual from 'fast-deep-equal';

export type MessageEvents = {
  click: (e: MouseEvent) => void;
  blur: (e: MouseEvent) => void;
  hover: (e: MouseEvent) => void;
  destroy: () => void;
};

export const INBOXSDK_CLASS = 'inboxsdk__appMenuItem' as const;

export class GmailAppMenuItemView extends (EventEmitter as new () => TypedEventEmitter<MessageEvents>) {
  static elementCss = {
    HOVER: 'aIk',
    ACTIVE: 'apV',
    SDK_ACTIVE: 'inboxsdk__appMenuItem_active',
  } as const;

  #menuItemDescriptor: AppMenuItemDescriptor;
  #element: HTMLElement;
  #iconElement: HTMLElement;
  #headingElement: HTMLElement;
  #destroyed = false;
  #driver: GmailDriver;

  get element() {
    return this.#element;
  }

  set menuItemDescriptor(newMenuItemDescriptor) {
    this.#menuItemDescriptor = newMenuItemDescriptor;
    this.#update();
  }

  get menuItemDescriptor() {
    return this.#menuItemDescriptor;
  }

  constructor(driver: GmailDriver, menuItemDescriptor: AppMenuItemDescriptor) {
    super();
    this.#driver = driver;
    this.#iconElement = this.#setupIconElement();
    this.#headingElement = this.#setupHeadingElement();
    this.#element = this.#setupElement();
    this.#menuItemDescriptor = menuItemDescriptor;
    this.#update();

    stylesStream
      .skipDuplicates((a, b) => isEqual(a, b))
      .onValue(({ type }) => {
        if (type === 'theme') {
          this.#update();
        }
      });

    driver.getStopper().onValue(() => this.remove());
    this.#element.addEventListener('click', (e) => this.#onClick(e));
    this.#element.addEventListener('mouseleave', this.#onBlur);
    this.#iconElement.addEventListener('mouseenter', this.#onHover);
  }

  remove() {
    if (this.#destroyed) return;
    this.#destroyed = true;
    this.element?.remove();
    this.emit('destroy');
  }

  #setupIconElement() {
    const icon = document.createElement('div');
    icon.setAttribute('role', 'link');
    icon.tabIndex = -1;
    return icon;
  }

  #setupHeadingElement() {
    const heading = document.createElement('div');
    heading.className = cx(
      this.#driver.selectors.classNamesByKey('appMenu.itemHeading'),
    );
    heading.setAttribute('role', 'heading');
    heading.setAttribute('aria-level', '2');
    return heading;
  }

  #setupElement() {
    const element = document.createElement('div');
    element.className = this.#elementClassName();
    element.append(this.#iconElement, this.#headingElement);
    return element;
  }

  #elementClassName() {
    return cx(
      this.#driver.selectors.classNamesByKey('appMenu.item'),
      INBOXSDK_CLASS,
    );
  }

  #update() {
    const element = this.element;
    if (!element) return;

    const existingClassNames = Object.values(
      GmailAppMenuItemView.elementCss,
    ).filter((className) => element.classList.contains(className));
    element.className = cx(
      this.#elementClassName(),
      this.#menuItemDescriptor?.className,
      ...existingClassNames,
    );

    this.#updateName();
    this.#updateIcon();
    this.#updateARIA();
  }

  #updateName() {
    this.#headingElement.textContent = this.#menuItemDescriptor?.name ?? '';
  }

  static #preloadedIcons = new Set<string>();

  #updateIcon() {
    const { iconUrl, iconClassName } = this.#menuItemDescriptor ?? {};

    if (iconUrl) {
      const rawTheme = this.#driver.elementGetter.isDarkTheme()
        ? iconUrl.darkTheme
        : iconUrl.lightTheme;

      if (!rawTheme) return;

      const theme = typeof rawTheme === 'string' ? rawTheme : rawTheme.default;
      const activeImg =
        typeof rawTheme === 'string' ? rawTheme : rawTheme.active;

      // alleviate FOUC when switching between active and default icons
      // https://stackoverflow.com/a/68521953/1924257
      for (const url of [theme, activeImg]) {
        if (GmailAppMenuItemView.#preloadedIcons.has(url)) continue;
        GmailAppMenuItemView.#preloadedIcons.add(url);

        var link = document.createElement('link');
        link.rel = 'preload';
        link.as = 'image';
        link.href = url;
        document.head.appendChild(link);
      }

      this.#iconElement.style.setProperty(
        '--background-image',
        `url(${theme})`,
      );
      this.#iconElement.style.setProperty(
        '--background-image--active',
        `url(${activeImg})`,
      );
    }

    this.#iconElement.className = cx(
      this.#driver.selectors.classNamesByKey('appMenu.itemIcon'),
      iconClassName,
    );
  }

  #updateARIA() {
    this.#iconElement.setAttribute(
      'aria-label',
      this.#menuItemDescriptor?.name ?? '',
    );
  }

  #onClick(e: MouseEvent) {
    this.emit('click', e);
    this.#menuItemDescriptor?.onClick?.(e);

    if (this.#menuItemDescriptor?.routeID) {
      this.#driver.goto(
        this.#menuItemDescriptor.routeID,
        this.#menuItemDescriptor.routeParams,
      );
    }
  }

  #onBlur = (e: MouseEvent) => {
    this.emit('blur', e);
  };

  #onHover = (e: MouseEvent) => {
    this.emit('hover', e);
    this.#menuItemDescriptor?.onHover?.(e);
  };
}
