const { spawnSync } = require('child_process');

const baseArgs = ['run', '--with', 'pillow', '--with', 'numpy', '--with', 'opencv-python-headless', 'tools/prepare_pictures.py'];

let res = spawnSync('uv', ['run', '--offline', ...baseArgs.slice(1)], { stdio: 'inherit' });
if (res.status !== 0) {
  res = spawnSync('uv', baseArgs, { stdio: 'inherit' });
}
if (res.status !== 0) {
  console.warn('Warning: tools/prepare_pictures.py did not complete cleanly; using existing src/data/pictures.js if present.');
}
