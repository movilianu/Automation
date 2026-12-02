const { spawn } = require('node:child_process');

const env = { ...process.env };
delete env.ELECTRON_RUN_AS_NODE;
const desktop = spawn(require('electron'), ['.'], { env, stdio: 'inherit' });
desktop.on('error', error => {
  console.error(error.message);
  process.exitCode = 1;
});
desktop.on('exit', code => { process.exitCode = code ?? 1; });
