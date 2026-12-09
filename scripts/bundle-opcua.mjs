// Bundle node-opcua (ESM-only) into a CJS file Electron 33 can require().
//
// Why: Electron 33 runs Node 20, whose ESM loader cannot resolve the named
// export `Crypto` from the CJS package @peculiar/webcrypto (its exports are
// not statically detectable), so `import('node-opcua')` throws
// "Named export 'Crypto' not found" in the Electron main process.
// esbuild resolves that interop at bundle time with runtime property
// access, which works. The app requires vendor/node-opcua.cjs.
//
// Runs automatically on `npm install` / `npm ci` via the postinstall
// script. The bundle is generated, not committed (see .gitignore).
import { build } from 'esbuild';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.join(root, '..');

await build({
  entryPoints: [path.join(repoRoot, 'node_modules', 'node-opcua', 'dist', 'index.js')],
  bundle: true,
  platform: 'node',
  format: 'cjs',
  outfile: path.join(repoRoot, 'vendor', 'node-opcua.cjs'),
  // proper-lockfile is dynamically imported by @ster5/global-mutex and
  // must resolve at runtime from node_modules; keep it external.
  external: ['proper-lockfile'],
  logLevel: 'warning',
});
console.log('bundled node-opcua -> vendor/node-opcua.cjs');
