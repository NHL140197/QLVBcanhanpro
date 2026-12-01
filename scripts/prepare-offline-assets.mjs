import { copyFileSync, mkdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const copies = [
  ['node_modules/tesseract.js/dist/worker.min.js', 'public/tesseract/worker.min.js'],
  [
    'node_modules/tesseract.js-core/tesseract-core-lstm.wasm.js',
    'public/tesseract/core/tesseract-core-lstm.wasm.js',
  ],
  [
    'node_modules/tesseract.js-core/tesseract-core-simd-lstm.wasm.js',
    'public/tesseract/core/tesseract-core-simd-lstm.wasm.js',
  ],
  [
    'node_modules/tesseract.js-core/tesseract-core-relaxedsimd-lstm.wasm.js',
    'public/tesseract/core/tesseract-core-relaxedsimd-lstm.wasm.js',
  ],
  [
    'node_modules/@tesseract.js-data/vie/4.0.0_best_int/vie.traineddata.gz',
    'public/tesseract/lang/4.0.0_best_int/vie.traineddata.gz',
  ],
];

for (const [source, destination] of copies) {
  const sourcePath = path.join(root, source);
  const destinationPath = path.join(root, destination);
  mkdirSync(path.dirname(destinationPath), { recursive: true });
  copyFileSync(sourcePath, destinationPath);
  console.log(`Prepared ${destination} (${statSync(destinationPath).size} bytes)`);
}
