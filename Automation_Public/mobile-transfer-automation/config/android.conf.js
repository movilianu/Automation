import { config as shared } from './shared.js';

export const config = {
  ...shared, hostname: '127.0.0.1', port: 4723, path: '/',
  capabilities: [{
    platformName: 'Android', browserName: 'Chrome',
    'appium:automationName': 'UiAutomator2',
    'appium:deviceName': 'Android Emulator',
    ...(process.env.POLLEN_ANDROID_UDID && { 'appium:udid': process.env.POLLEN_ANDROID_UDID }),
    ...(process.env.POLLEN_CHROMEDRIVER && { 'appium:chromedriverExecutable': process.env.POLLEN_CHROMEDRIVER })
  }]
};
