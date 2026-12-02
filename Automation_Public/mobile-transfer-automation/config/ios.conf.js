import { config as shared } from './shared.js';

export const config = {
  ...shared, hostname: '127.0.0.1', port: 4723, path: '/',
  capabilities: [{
    platformName: 'iOS', browserName: 'Safari',
    'appium:automationName': 'XCUITest',
    'appium:deviceName': process.env.POLLEN_IOS_DEVICE || 'iPhone 16'
  }]
};
