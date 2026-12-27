const fs = require('fs');
const path = require('path');

const cfgPath = path.join(__dirname, '..', 'node_modules', 'react-scripts', 'config', 'webpack.config.js');
if (fs.existsSync(cfgPath)) {
  const src = fs.readFileSync(cfgPath, 'utf8');
  if (!src.includes('allowOutside:')) {
    const target = '      path: paths.appBuild,';
    if (src.includes(target)) {
      const next = src.replace(target, `${target}\n      allowOutside: true,`);
      fs.writeFileSync(cfgPath, next, 'utf8');
    }
  }
}
