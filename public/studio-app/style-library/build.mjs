#!/usr/bin/env node
/**
 * 风格库构建 / 校验。
 *
 * 用法：
 *   node style-library/build.mjs            # 校验 + 生成 bundle/index
 *   node style-library/build.mjs --check    # 只校验，不写文件
 *   node style-library/build.mjs --prompt muzi --intensity medium
 *   node style-library/build.mjs --emit-app # 额外生成 assets/styles.generated.js
 *
 * 规则：
 * - entries/*.json 是唯一源文件，bundle 和 index 都是生成物，不要手改；
 * - published / deprecated 才会进入运行时 bundle；
 * - draft / review 只做校验，不参与构建，避免半成品被项目引用。
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { compileStyleBlock, MAX_STYLE_BLOCK_CHARS } from './compile.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ENTRIES_DIR = path.join(HERE, 'entries');
const LIBRARY_FILE = path.join(HERE, 'library.json');
const BUNDLE_FILE = path.join(HERE, 'bundle/styles.bundle.json');
const INDEX_FILE = path.join(HERE, 'index.json');
const APP_OUTPUT = path.join(HERE, '..', 'assets', 'styles.generated.js');

const args = process.argv.slice(2);
const checkOnly = args.includes('--check');
const emitApp = args.includes('--emit-app');
const promptIndex = args.indexOf('--prompt');
const intensityArg = args.indexOf('--intensity');
const intensity = intensityArg >= 0 ? args[intensityArg + 1] : 'medium';

const STATUSES = ['draft', 'review', 'published', 'deprecated', 'archived'];
const SAMPLE_RIGHTS = ['original', 'original-pastiche', 'licensed', 'public-domain', 'user-provided'];
const PROVENANCE_TYPES = ['original', 'user-provided', 'public-figure-reference', 'public-domain-reference', 'licensed'];
const REQUIRED = [
  'id', 'order', 'version', 'status', 'name', 'tagline', 'description', 'language', 'tags',
  'rules', 'samples', 'intensity', 'avoid', 'provenance', 'owners', 'createdAt', 'updatedAt', 'changelog'
];

const errors = [];
const warnings = [];
const fail = (file, msg) => errors.push(`${path.basename(file)}: ${msg}`);
const warn = (file, msg) => warnings.push(`${path.basename(file)}: ${msg}`);

function readJson(file) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (e) {
    fail(file, 'JSON 解析失败：' + e.message);
    return null;
  }
}

const entries = [];
const library = readJson(LIBRARY_FILE);
if (!library) {
  printAndExit();
}
if (!library.libraryVersion || !/^\d{4}\.\d{2}\.\d+$/.test(library.libraryVersion)) {
  fail(LIBRARY_FILE, 'libraryVersion 需要形如 2026.11.0');
}

const files = fs.readdirSync(ENTRIES_DIR).filter(f => f.endsWith('.json') && !f.startsWith('_')).sort();

for (const file of files) {
  const full = path.join(ENTRIES_DIR, file);
  const e = readJson(full);
  if (!e) continue;

  for (const key of REQUIRED) {
    if (e[key] === undefined || e[key] === null || e[key] === '') fail(full, `缺少字段 ${key}`);
  }
  if (e.id && !/^[a-z][a-z0-9-]{2,31}$/.test(e.id)) fail(full, 'id 必须是小写字母开头、仅含小写字母/数字/连字符，3–32 位');
  if (e.version && !/^\d+\.\d+\.\d+$/.test(e.version)) fail(full, 'version 必须是语义化版本，例如 1.0.0');
  if (e.status && !STATUSES.includes(e.status)) fail(full, `status 必须是 ${STATUSES.join(' / ')}`);
  if (!Number.isInteger(e.order)) fail(full, 'order 必须是整数');
  if (e.createdAt && !/^\d{4}-\d{2}-\d{2}$/.test(e.createdAt)) fail(full, 'createdAt 必须是 YYYY-MM-DD');
  if (e.updatedAt && !/^\d{4}-\d{2}-\d{2}$/.test(e.updatedAt)) fail(full, 'updatedAt 必须是 YYYY-MM-DD');

  if (e.rules) {
    if (!Array.isArray(e.rules.do) || e.rules.do.length < 3) fail(full, 'rules.do 至少 3 条');
    if (!Array.isArray(e.rules.dont) || e.rules.dont.length < 2) fail(full, 'rules.dont 至少 2 条');
  }

  if (Array.isArray(e.samples)) {
    if (e.samples.length < 2 || e.samples.length > 5) fail(full, 'samples 需要 2–5 段');
    e.samples.forEach((s, i) => {
      if (!s.text || s.text.length < 10) fail(full, `samples[${i}].text 太短`);
      if (!SAMPLE_RIGHTS.includes(s.rights)) fail(full, `samples[${i}].rights 不合法`);
    });
  }

  if (e.intensity) {
    for (const level of ['light', 'medium', 'heavy']) {
      if (!e.intensity[level]) fail(full, `intensity.${level} 缺失`);
      else if (!e.intensity[level].instruction || !e.intensity[level].label) fail(full, `intensity.${level} 需要 label / instruction`);
    }
  }

  if (Array.isArray(e.avoid) && e.avoid.length < 3) fail(full, 'avoid 至少 3 个词');
  if (e.provenance) {
    if (!PROVENANCE_TYPES.includes(e.provenance.type)) fail(full, 'provenance.type 不合法');
    if (!e.provenance.rights) fail(full, 'provenance.rights 缺失');
    if (!e.provenance.disclaimer || e.provenance.disclaimer.length < 10) fail(full, 'provenance.disclaimer 太短');
  }
  if (!Array.isArray(e.owners) || !e.owners.length) fail(full, 'owners 至少 1 个');
  if (!Array.isArray(e.changelog) || !e.changelog.length) fail(full, 'changelog 至少 1 条');

  if (e.status === 'published') {
    if (!e.reviewer || e.reviewer.length < 2) fail(full, 'published 状态必须有 reviewer');
    if (!e.benchmark) fail(full, 'published 状态必须有 benchmark');
  }
  if (e.benchmark) {
    if (!e.benchmark.prompt || !Array.isArray(e.benchmark.expect) || !e.benchmark.expect.length) fail(full, 'benchmark 需要 prompt / expect');
  }

  if (['published', 'deprecated'].includes(e.status)) {
    try {
      const block = compileStyleBlock(e, 'medium');
      if (block.length > MAX_STYLE_BLOCK_CHARS) fail(full, `Prompt 块 ${block.length} 字，超过上限`);
    } catch (err) {
      fail(full, 'Prompt 编译失败：' + err.message);
    }
  } else {
    warn(full, `status=${e.status}，不会进入运行时 bundle`);
  }

  entries.push({ ...e, _file: full });
}

const ids = new Map();
const names = new Map();
for (const e of entries) {
  if (ids.has(e.id)) fail(e._file, `重复 id：${e.id}，与 ${path.basename(ids.get(e.id))} 冲突`);
  else ids.set(e.id, e._file);
  if (names.has(e.name)) fail(e._file, `重复名称：${e.name}`);
  else names.set(e.name, e._file);
}

if (promptIndex >= 0) {
  const id = args[promptIndex + 1];
  const e = entries.find(x => x.id === id);
  if (!e) {
    console.error('找不到风格：' + id);
    process.exit(1);
  }
  if (errors.length) {
    console.error(errors.join('\n'));
    process.exit(1);
  }
  console.log(compileStyleBlock(e, intensity));
  process.exit(0);
}

function printAndExit() {
  for (const w of warnings) console.warn('WARN ' + w);
  if (errors.length) {
    console.error('\n风格库校验失败：');
    for (const e of errors) console.error('  ✗ ' + e);
    console.error(`\n共 ${errors.length} 个问题，未写入任何文件。`);
    process.exit(1);
  }
  console.log(`✓ ${entries.length} 个风格通过校验`);
  process.exit(0);
}

if (errors.length) {
  printAndExit();
}

if (checkOnly) {
  printAndExit();
}

const runtimeStyles = entries
  .filter(e => ['published', 'deprecated'].includes(e.status))
  .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name, 'zh-CN'))
  .map(e => {
    const { _file, ...clean } = e;
    return {
      ...clean,
      compiled: {
        light: compileStyleBlock(clean, 'light'),
        medium: compileStyleBlock(clean, 'medium'),
        heavy: compileStyleBlock(clean, 'heavy')
      }
    };
  });

const generatedAt = new Date().toISOString();
const bundle = {
  schemaVersion: library.schemaVersion || '1.0.0',
  libraryVersion: library.libraryVersion,
  generatedAt,
  count: runtimeStyles.length,
  styles: runtimeStyles
};

const index = {
  libraryVersion: library.libraryVersion,
  updatedAt: library.updatedAt || '',
  generatedAt,
  count: entries.length,
  styles: entries
    .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name, 'zh-CN'))
    .map(e => ({
      id: e.id,
      aliases: e.aliases || [],
      version: e.version,
      status: e.status,
      name: e.name,
      tagline: e.tagline,
      order: e.order,
      tags: e.tags,
      updatedAt: e.updatedAt,
      replacedBy: e.replacedBy || null,
      hideInPicker: !!e.hideInPicker
    }))
};

fs.mkdirSync(path.dirname(BUNDLE_FILE), { recursive: true });
fs.writeFileSync(BUNDLE_FILE, JSON.stringify(bundle, null, 2) + '\n', 'utf8');
fs.writeFileSync(INDEX_FILE, JSON.stringify(index, null, 2) + '\n', 'utf8');

if (emitApp) {
  const appStyles = runtimeStyles.map(s => ({
    id: s.id,
    name: s.name,
    desc: s.tagline,
    traits: (s.tags || []).slice(0, 3),
    sample: s.samples && s.samples[0] ? s.samples[0].text : '',
    version: s.version,
    status: s.status,
    rules: s.rules,
    samples: s.samples,
    intensity: s.intensity,
    compiled: s.compiled,
    provenance: s.provenance
  }));
  const js = `/* AUTO-GENERATED by style-library/build.mjs — do not edit by hand. */
window.WS = window.WS || {};
WS.STYLE_LIBRARY = ${JSON.stringify(bundle, null, 2)};
WS.STYLES = ${JSON.stringify(appStyles, null, 2)};
`;
  fs.mkdirSync(path.dirname(APP_OUTPUT), { recursive: true });
  fs.writeFileSync(APP_OUTPUT, js, 'utf8');
  console.log('↳ 已生成 assets/styles.generated.js');
}

for (const w of warnings) console.warn('WARN ' + w);
console.log(`✓ 已生成 ${bundle.count} 个运行时风格（library ${library.libraryVersion}）`);
console.log('  → style-library/bundle/styles.bundle.json');
console.log('  → style-library/index.json');
