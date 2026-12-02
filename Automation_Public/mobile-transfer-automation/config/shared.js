export const config = {
  runner: 'local',
  specs: ['../test/specs/**/*.spec.js'],
  maxInstances: 1,
  logLevel: 'warn',
  framework: 'mocha',
  reporters: ['spec'],
  waitforTimeout: 8000,
  mochaOpts: { timeout: 45000 }
};
