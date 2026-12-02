import { $, browser } from '@wdio/globals';
import { fixtureUrl } from '../support/fixture.js';

export class TrailPage {
  async open(profile) {
    await browser.url(fixtureUrl + '?profile=' + profile);
    await $('#enter').click();
    await $('#profile-label').waitForDisplayed();
  }

  async showTransfer(id) {
    await $('[data-transfer="' + id + '"]').$('button=View details').click();
    await $('#transfer-state').waitForDisplayed();
  }

  async choose(selector, value) {
    const field = $(selector);
    if (browser.isMobile) {
      // The fixture uses HTML selects. Keep the interaction independent of the platform picker.
      await browser.execute((select, option) => {
        select.value = option;
        select.dispatchEvent(new Event('change', { bubbles: true }));
      }, await field, value);
    } else {
      await field.selectByVisibleText(value);
    }
  }

  async action(id, message) {
    await $(id).click();
    await this.waitForMessage(message);
  }

  async waitForMessage(message) {
    await browser.waitUntil(async () => await $('#status').getText() === message,
      { timeoutMsg: 'Expected status: ' + message });
  }
}
