// cPanel Phusion Passenger ("Setup Node.js App") zero-rebuild startup entry point
const fs = require('fs');
const path = require('path');

process.env.NODE_ENV = process.env.NODE_ENV || 'production';

const rootDir = __dirname;
try {
  process.chdir(rootDir);
} catch (_) {}
process.env.PRINTFLOW_ROOT_DIR = process.env.PRINTFLOW_ROOT_DIR || rootDir;
const dataDir = process.env.PRINTFLOW_DATA_DIR
  ? path.resolve(process.env.PRINTFLOW_DATA_DIR)
  : path.resolve(rootDir, 'data');
const uploadsDir = path.resolve(dataDir, 'uploads');
const tmpDir = path.resolve(rootDir, 'tmp');
const storeFile = path.resolve(dataDir, 'store.json');
const backupFile = path.resolve(dataDir, 'store.backup.json');

try {
  fs.mkdirSync(uploadsDir, { recursive: true });
  fs.mkdirSync(tmpDir, { recursive: true });
  if (fs.existsSync(storeFile)) {
    const raw = fs.readFileSync(storeFile, 'utf8');
    if (raw.trim().startsWith('{')) {
      JSON.parse(raw);
      fs.writeFileSync(backupFile, raw, 'utf8');
    }
  }
} catch (prepErr) {
  console.warn('PrintFlow pre-start data check warning:', prepErr && prepErr.message ? prepErr.message : prepErr);
}

const serverBundle = path.resolve(rootDir, 'dist-server', 'server.mjs');
if (!fs.existsSync(serverBundle)) {
  console.error(
    'Pre-built server bundle (dist-server/server.mjs) not found. Run "npm run build" once in VS Code and push dist/ + dist-server/ to GitHub.'
  );
  process.exit(1);
}

import('./dist-server/server.mjs').catch((err) => {
  console.error('Failed to start PrintFlow AutoPrint server:', err);
  process.exit(1);
});
