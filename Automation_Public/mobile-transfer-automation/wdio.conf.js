import { once } from 'node:events';
import { config as shared } from './config/shared.js';
import { createFixture } from './serve.mjs';

let service;
export const config = {
  ...shared,
  specs: ['./test/specs/**/*.spec.js'],
  capabilities: [{ browserName: 'chrome', 'goog:chromeOptions': { args: ['--headless=new'] } }],
  async onPrepare() {
    service = createFixture().listen(8765, '127.0.0.1');
    await once(service, 'listening');
  },
  async onComplete() {
    if (service?.listening) await new Promise(resolve => service.close(resolve));
  }
};
