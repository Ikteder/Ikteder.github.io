import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';
const root = new URL('../', import.meta.url);
await build({
  entryPoints: [fileURLToPath(new URL('assets/scene.js', root))],
  outfile: fileURLToPath(new URL('assets/scene.bundle.js', root)),
  bundle: true, minify: true, format: 'esm', target: ['es2022'],
  legalComments: 'eof', logLevel: 'info',
});
