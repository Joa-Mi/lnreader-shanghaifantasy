// Compiles src/*.ts -> plugins/*.js (ES5/CommonJS, same settings as the official
// lnreader-plugins repo) and generates plugins.json / plugins.min.json.
//
// Base URL used inside plugins.json is resolved in this order:
//   1. USER_CONTENT_BASE env var (e.g. https://raw.githubusercontent.com/me/repo/main)
//   2. the git "origin" remote + current branch
import fs from 'fs';
import path from 'path';
import ts from 'typescript';
import { minify_sync } from 'terser';
import { execSync } from 'child_process';

const OUT = 'plugins';
const STATIC = 'public/static';
const JS_OUT = '.js/src/plugins';
const DIST = '.dist';

function baseUrl() {
  if (process.env.USER_CONTENT_BASE) return process.env.USER_CONTENT_BASE.replace(/\/$/, '');
  const remote = execSync('git remote get-url origin').toString().trim();
  const branch = execSync('git branch --show-current').toString().trim() || 'main';
  const m = remote.match(/([^:/]+?)\/([^/.]+)(\.git)?$/);
  if (!m) throw new Error('Cannot parse git remote; set USER_CONTENT_BASE');
  return `https://raw.githubusercontent.com/${m[1]}/${m[2]}/${branch}`;
}

const BASE = baseUrl();
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
fs.rmSync(JS_OUT, { recursive: true, force: true });
fs.mkdirSync(JS_OUT, { recursive: true });
fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });

// stub so we can read plugin metadata without the LNReader runtime
const proxy = (() => {
  const mk = () => new Proxy(function () {}, {
    get: (_, p) => (p === 'get' ? a => a : mk()),
    apply: () => mk(),
    construct: () => mk(),
  });
  return mk();
})();

const index = [];
for (const file of fs.readdirSync('src').filter(f => f.endsWith('.ts'))) {
  const source = fs.readFileSync(path.join('src', file), 'utf8');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      target: ts.ScriptTarget.ES5,
      module: ts.ModuleKind.CommonJS,
      esModuleInterop: true,
      strict: false,
    },
  });
  const min = minify_sync(outputText, {
    compress: { arrows: false },
    mangle: {},
    ecma: 5,
    module: true,
    toplevel: true,
  }).code;
  const jsName = file.replace(/\.ts$/, '.js');
  fs.writeFileSync(path.join(OUT, jsName), min);
  fs.writeFileSync(path.join(JS_OUT, jsName), min);

  const instance = Function(
    'require', 'module',
    `const exports = module.exports = {}; ${min}; return exports.default`,
  )(() => proxy, {});
  const { id, name, site, version, icon } = instance;
  index.push({
    id,
    name,
    site,
    lang: 'English',
    version,
    url: `${BASE}/.js/src/plugins/${jsName}`,
    iconUrl: `${BASE}/${STATIC}/${icon}`,
  });
  console.log(`built ${name} (${id}) v${version}`);
}

fs.writeFileSync('plugins.json', JSON.stringify(index, null, '\t'));
fs.writeFileSync('plugins.min.json', JSON.stringify(index));
fs.writeFileSync(path.join(DIST, 'plugins.json'), JSON.stringify(index, null, '\t'));
fs.writeFileSync(path.join(DIST, 'plugins.min.json'), JSON.stringify(index));
console.log('Repo URL for LNReader:', `${BASE}/${DIST}/plugins.min.json`);
