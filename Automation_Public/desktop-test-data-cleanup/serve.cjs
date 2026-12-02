const { createDemoApi } = require('./api.cjs');

createDemoApi().listen(8766, '127.0.0.1', () => {
  console.log('Desktop Test Data Cleanup API: http://127.0.0.1:8766');
});
