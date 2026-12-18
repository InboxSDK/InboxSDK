import GmailElementGetter from './gmail-element-getter';
import SelectorRegistry from '../../lib/dom/selectorRegistry';
import Logger from '../../lib/logger';

function makeElementGetter() {
  const driver: any = { selectors: new SelectorRegistry() };
  return new GmailElementGetter(driver);
}

describe('getContentSectionElement with Chat off', () => {
  let errorSpy: jest.SpyInstance;
  beforeEach(() => {
    errorSpy = jest.spyOn(Logger, 'error').mockImplementation(() => undefined);
  });
  afterEach(() => errorSpy.mockRestore());

  test('skips an element another extension inserted before the content section', () => {
    document.body.innerHTML = `
      <div class="aeN"></div>
      <div class="nH bkK">
        <div class="ms-monitor-reply-list"></div>
        <div class="nH" id="content"></div>
      </div>`;
    expect(makeElementGetter().getContentSectionElement()).toBe(
      document.getElementById('content'),
    );
    expect(errorSpy).not.toHaveBeenCalled();
  });

  test('returns the content section when it is the first child', () => {
    document.body.innerHTML = `
      <div class="aeN"></div>
      <div class="nH bkK"><div class="nH" id="content"></div></div>`;
    expect(makeElementGetter().getContentSectionElement()).toBe(
      document.getElementById('content'),
    );
    expect(errorSpy).not.toHaveBeenCalled();
  });
});
