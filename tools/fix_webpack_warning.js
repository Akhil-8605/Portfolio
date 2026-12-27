const fs = require('fs');
const path = require('path');

const cfgPath = path.join(__dirname, '..', 'node_modules', 'react-scripts', 'config', 'webpack.config.js');
const schemaPath = path.join(__dirname, '..', 'node_modules', 'webpack', 'schemas', 'WebpackOptions.json');

if (fs.existsSync(cfgPath)) {
  const supportsAllowOutside =
    fs.existsSync(schemaPath) && fs.readFileSync(schemaPath, 'utf8').includes('"allowOutside"');
  const src = fs.readFileSync(cfgPath, 'utf8');

  if (supportsAllowOutside && !src.includes('allowOutside:')) {
    const target = '      path: paths.appBuild,';
    if (src.includes(target)) {
      fs.writeFileSync(cfgPath, src.replace(target, `${target}\n      allowOutside: true,`), 'utf8');
    }
  } else if (!supportsAllowOutside && src.includes('allowOutside:')) {
    fs.writeFileSync(cfgPath, src.replace(/\r?\n\s*allowOutside:\s*true,/, ''), 'utf8');
  }
}
