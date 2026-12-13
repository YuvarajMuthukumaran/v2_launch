// Rebuilds js/hands.js from hands.src.js, bundling only the parts of three.js it uses.
// Run from the repo root: npm i --no-save three@0.187.0 esbuild && node tools/hands/build.mjs
import { build } from 'esbuild';
await build({
  entryPoints: ['tools/hands/hands.src.js'],
  bundle: true, minify: true, format: 'esm', target: 'es2020', legalComments: 'none',
  outfile: 'js/hands.js',
  banner: { js: '/* Tulasi Healthcare 3D hands. Includes three.js (MIT License, Copyright 2010-2025 three.js authors). */' },
});
