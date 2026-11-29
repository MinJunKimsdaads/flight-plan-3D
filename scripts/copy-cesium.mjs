// Cesium 런타임 자산(Workers · Assets · ThirdParty · Widgets)을 node_modules 에서 public/cesium/ 으로 복사한다.
// 앱 코드는 'cesium' 패키지에서 번들되고, 이 자산들은 런타임에 CESIUM_BASE_URL(= <base>cesium/)에서 받는다.
// 예전에는 이 폴더(약 21MB)를 통째로 커밋해서, 패키지를 올리면 자산 버전이 어긋날 수 있었다.
// 지금은 npm run dev / build 직전에 설치된 버전으로 다시 만든다. public/cesium/data/ (우리 모델)만 커밋한다.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const pkgDir = path.dirname(require.resolve('cesium/package.json'));
const { version } = require('cesium/package.json');
const src = path.join(pkgDir, 'Build', 'Cesium');
const dest = path.resolve('public', 'cesium');
const stamp = path.join(dest, '.cesium-version');
const DIRS = ['Workers', 'Assets', 'ThirdParty', 'Widgets'];

const current = fs.existsSync(stamp) ? fs.readFileSync(stamp, 'utf8').trim() : null;
if (current === version && DIRS.every((d) => fs.existsSync(path.join(dest, d)))) {
  console.log(`cesium 자산 ${version} — 이미 있음`);
  process.exit(0);
}

for (const d of DIRS) {
  fs.rmSync(path.join(dest, d), { recursive: true, force: true });
  fs.cpSync(path.join(src, d), path.join(dest, d), { recursive: true });
}
fs.writeFileSync(stamp, `${version}\n`);
console.log(`cesium 자산 ${version} → public/cesium/ (${DIRS.join(', ')})`);
