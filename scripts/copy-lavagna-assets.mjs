import { copyFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const lavagna = resolve(root, 'packages/lavagna');
const source = resolve(root, 'node_modules/onnxruntime-web/dist');

await mkdir(resolve(root, 'public/ort'), { recursive: true });
await copyFile(
  resolve(source, 'ort-wasm-simd-threaded.wasm'),
  resolve(root, 'public/ort/ort-wasm-simd-threaded.wasm'),
);

await mkdir(resolve(root, 'public/models'), { recursive: true });
await copyFile(
  resolve(lavagna, 'public/models/accuscan-model.onnx'),
  resolve(root, 'public/models/accuscan-model.onnx'),
);
await copyFile(
  resolve(lavagna, 'public/models/ACCUSCAN-LICENSE.txt'),
  resolve(root, 'public/models/ACCUSCAN-LICENSE.txt'),
);
await copyFile(
  resolve(lavagna, 'public/canva-callback.html'),
  resolve(root, 'public/canva-callback.html'),
);
