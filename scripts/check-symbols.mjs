#!/usr/bin/env node
// ---------------------------------------------------------------------------
// ★ 符号存在性检查（自 check_system.mjs 第 6 项拆出，2026-12-25，判据与白名单原样保留）：
//   .claude/ 文档提到的 `ENDPOINT_*` 等常量族与 `$scss` 变量必须在 src/ 真实存在（错误级）；
//   类名与 `name()` 调用形为警告级（模板与示例里会出现通用占位名）。
//   为什么必须有这条：文档漂移成「幽灵引用」后，AI 会照着不存在的符号写代码（源仓 K-25 教训）。
// 运行：npm run check:symbols
// ---------------------------------------------------------------------------
import { readFile, readdir } from 'node:fs/promises';
import { join, relative } from 'node:path';

const ROOT = process.cwd();
const CLAUDE_DIR = join(ROOT, '.claude');

const errors = [];
const warnings = [];
const err = msg => errors.push(msg);
const warn = msg => warnings.push(msg);

async function walk(dir, out = []) {
	let entries;
	try {
		entries = await readdir(dir, { withFileTypes: true });
	} catch {
		return out;
	}
	for (const e of entries) {
		const full = join(dir, e.name);
		if (e.isDirectory()) await walk(full, out);
		else if (e.isFile()) out.push(full);
	}
	return out;
}

async function read(p) {
	try {
		return await readFile(p, 'utf8');
	} catch {
		return '';
	}
}

const rel = p => relative(ROOT, p);

// ── 判据白名单（口径见各注释；改动前读 check_system 时代的评审记录） ──────────

const HISTORICAL_MARKERS = [
	'已删', '不存在', '别照着', '旧文档', '历史', '更正', '作废',
	'已从', '取代原', '迁移过来', '迁移批', 'C 端', '曾',
	'没有', '别再', '未定义', '不存', '收口', '删掉', '删除'
];

// ★ 标记词只在**与符号同一个分句**里才豁免（整行豁免会让真缺陷借无关的「没有」躲过）。
// 分句边界：`，。；,;!?！？|`；括号/顿号/引号/冒号**不算**（限制语/并列/呈现分隔）；
// 换行默认不算（本仓 .md 硬换行），只有块级起点（空行/列表/引用/表格/标题）才算。
// 已知盲区：两行连续散文且前行无句末标点时算同一分句——对策是写法：警示行把标记词写在符号所在行。
const CLAUSE_SPLIT = /[，。；,;!?！？|]/;
const BLOCK_LINE_START = /^\s*(?:[-*+>|#]|\d+\.)/;

// Vue / uni 运行时的 `$` 前缀 API，不是 SCSS 变量
const DOLLAR_API_ALLOW = new Set([
	'on', 'once', 'off', 'emit', 'refs', 'ref', 'nextTick', 'set', 'delete',
	'el', 'parent', 'root', 'slots', 'attrs', 'props', 'data', 'watch', 'forceUpdate'
]);

// 元变量（讲机制时用的占位名，不指任何真实 token）
const SCSS_META_ALLOW = new Set(['var', 'name', 'value', 'xxx', 'yyy']);

// 示例页面前缀 / 通用元变量类名 / 骨架模板示例组件（ui-kit.md 文末骨架的 app-thing）
const PLACEHOLDER_CLASSES = new Set([
	'vlist-page', 'fform', 'foo', 'bar',
	'urole', 'actionbar', 'chk', 'selall',
	'app-thing'
]);

// examples / templates 本身就是骨架与示例，其 class="…" 是占位前缀，不是对本工程的断言
const SYNTHETIC_PATHS = ['.claude/examples/', '.claude/templates/'];

// JSON Schema 关键字（response.schema.json 里的 $ref / $schema 不是 SCSS 变量）
const JSON_SCHEMA_KEYS = new Set(['ref', 'schema', 'id', 'defs', 'comment', 'anchor', 'dynamicRef']);

// 规定的虚构示例（examples/README.md 的教学用假契约，不是编造）
const FICTIONAL_CONSTANTS = new Set(['ENDPOINT_VEHICLE_LIST']);

// 文件名排除表：`.gitignore` / `.wxml` 这类**文件**会被类名正则误抓
const NOT_A_CLASS = new Set([
	'gitignore', 'last-sync', 'wxml', 'wxss', 'ts', 'js', 'mjs', 'json', 'md', 'scss',
	'css', 'html', 'yml', 'yaml', 'sh', 'vue', 'env', 'npmrc', 'nvmrc', 'editorconfig',
	'prettierrc', 'eslintrc', 'browserslistrc', 'husky', 'codegraph', 'claude', 'git'
]);

// 明确不参与检查的路径：审计记录（必然保留旧符号）+ 脚本自身（注释里谈旧符号）
const SYMBOL_SKIP_PATHS = [
	'.claude/CHANGELOG.md',
	'.claude/changelog/',
	'.claude/project-meta/versions/',
	'.claude/scripts/',
	'changelog.md',
	'bug_history.md'
];

// 第三方（uview / uni-app 运行时）的类名不在本仓有定义
const CLASS_ALLOW_PREFIX = /^\.(u-|up-|uni-|color-|cu-|bg-|text-|flex|margin|padding)/;

// 文档里的通用示例名（不是项目符号，也不必在 src 里有声明）
const CALL_ALLOWLIST = new Set([
	'doThing', 'fetchList', 'doLogin', 'doBind', 'someFn', 'myFn', 'foo', 'bar'
]);

async function checkSymbolExistence() {
	const srcFiles = (await walk(join(ROOT, 'src')))
		.filter(f => /\.(js|vue|scss|css)$/.test(f) && !f.includes('uni_modules'));

	// ── 真源集合 ──
	const configNames = new Map();   // 'config/dict' → Set(names)
	const declared = new Set();      // src/ 里所有 export 或局部声明的标识符
	const scssVars = new Set();      // src/ 里所有 $var 定义（含组件局部）
	const classNames = new Set();    // src/ 里所有 .class 定义

	for (const f of srcFiles) {
		const src = await read(f);
		const r = rel(f);

		// ⚠️ 这份文件名清单是**硬编码**的：新增/改名 config 文件时必须同步改这里，
		// 否则它的导出不进 configNames，① 会把文档里引用该文件的族常量报成「编造」。
		if (/config\/(dict|endpoints|app|env|access|theme|mock|runtime|demo)\.js$/.test(r)) {
			const key = r.replace(/^src\//, '');
			const set = configNames.get(key) || new Set();
			for (const m of src.matchAll(/export\s+(?:const|function|class)\s+([A-Za-z_$][\w$]*)/g)) set.add(m[1]);
			configNames.set(key, set);
		}
		if (/\.(js|vue)$/.test(f)) {
			for (const m of src.matchAll(/export\s+(?:async\s+)?(?:function|const|class|let)\s+([A-Za-z_$][\w$]*)/g)) declared.add(m[1]);
			for (const m of src.matchAll(/(?:^|\n)\s*(?:async\s+)?function\s+([A-Za-z_$][\w$]*)/g)) declared.add(m[1]);
			for (const m of src.matchAll(/(?:^|\n)\s*(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=/g)) declared.add(m[1]);
			// 命名再导出（`export { sessionReady }` / `export { a as b }`）——
			// route.js / http/index.js / store/index.js 用的就是它，不认会把现役名字误报成「已删」
			for (const m of src.matchAll(/export\s*\{([^}]*)\}/g)) {
				for (const part of m[1].split(',')) {
					const name = part.trim().split(/\s+as\s+/).pop().trim();
					if (/^[A-Za-z_$][\w$]*$/.test(name)) declared.add(name);
				}
			}
		}
		for (const m of src.matchAll(/\$([a-z][a-z0-9-]*)\s*:/g)) scssVars.add(m[1]);
		for (const m of src.matchAll(/\.([a-z][a-z0-9_-]*)/g)) classNames.add(m[1]);
		// ★ 嵌套修饰符：SCSS 里写成 `&--brand` / `&__elem`（没有前导点），
		// 不认它就会把 `.tag--brand`（真实存在于 scaffold 的 `.tag { &--brand }`）误报成不存在
		const stack = [];
		for (const line of src.split('\n')) {
			const top = line.match(/^\s*(\.[a-z][a-z0-9_-]*)\s*[,{]?/);
			if (top) { stack.push(top[1].slice(1)); continue; }
			const amp = line.match(/&(--|__)([a-z0-9-]+)/);
			if (amp && stack.length) classNames.add(`${stack[stack.length - 1]}${amp[1]}${amp[2]}`);
		}
	}

	// 文档会引用检查脚本自己的函数名，故把它们也算「有声明」（两处脚本目录都扫）
	for (const dir of [join(CLAUDE_DIR, 'scripts'), join(ROOT, 'scripts')]) {
		for (const f of (await walk(dir)).filter(x => /\.mjs$/.test(x))) {
			const src = await read(f);
			for (const m of src.matchAll(/(?:function|const)\s+([A-Za-z_$][\w$]*)/g)) declared.add(m[1]);
		}
	}

	const allConfigNames = new Set();
	for (const set of configNames.values()) for (const n of set) allConfigNames.add(n);

	// ── 扫 .claude/ ──
	const claudeFiles = (await walk(CLAUDE_DIR)).filter(f => /\.(md|json|vue|js|yaml)$/.test(f));
	const seen = new Set(); // 同一 (文件, 符号) 只报一次

	let scanned = 0;
	for (const f of claudeFiles) {
		const r = rel(f);
		if (SYMBOL_SKIP_PATHS.some(p => r.includes(p))) continue;
		scanned++;
		const text = await read(f);
		const lines = text.split('\n');

		// ★ 分句区间在**整个文件**上算（本仓 .md 硬换行，按行切会把正当警示行误报）；
		// 块级起点（空行/列表/引用/表格/标题）当边界，否则相邻列表项会并成一个分句。
		const clauses = [];
		{
			const hardStarts = new Set();
			let acc = 0;
			for (const L of lines) {
				// 记的是上一行末尾的 `\n`（acc - 1），记错位置会把本行首字符吞进上一个分句
				if (acc > 0 && (L.trim() === '' || BLOCK_LINE_START.test(L))) hardStarts.add(acc - 1);
				acc += L.length + 1;
			}
			let s = 0;
			for (let p = 0; p <= text.length; p++) {
				if (p === text.length || CLAUSE_SPLIT.test(text[p]) || hardStarts.has(p)) { clauses.push([s, p]); s = p + 1; }
			}
		}
		const lineStart = [];
		{ let acc = 0; for (const L of lines) { lineStart.push(acc); acc += L.length + 1; } }
		const isHistorical = abs => {
			const c = clauses.find(([s, e]) => abs >= s && abs < e);
			return c ? HISTORICAL_MARKERS.some(mk => text.slice(c[0], c[1]).includes(mk)) : false;
		};

		lines.forEach((line, i) => {
			const at = `${r}:${i + 1}`;
			const mark = idx => isHistorical(lineStart[i] + idx);

			// ① 常量家族（错误级）
			for (const m of line.matchAll(/`?\b((?:ENDPOINT|CODE|PERM|FORM_TYPE|FIELD_GROUP|MODULE_TYPE)_[A-Z0-9_]+)\b`?/g)) {
				const name = m[1];
				if (mark(m.index)) continue;
				if (/X{2,}/.test(name)) continue;
				if (name.includes('__') || name.endsWith('_')) continue;
				if (line[m.index + m[0].length] === '*') continue;
				if (FICTIONAL_CONSTANTS.has(name)) continue;
				if (allConfigNames.has(name)) continue;
				const k = `${at}|${name}`;
				if (seen.has(k)) continue;
				seen.add(k);
				err(`${at} 提到常量 ${name}，但 config/ 里没有它（已删？还是编造？）`);
			}

			// ② SCSS 变量（错误级）
			for (const m of line.matchAll(/(?<![.\w$])\$([a-z][a-z0-9-]*)/g)) {
				const name = m[1];
				if (mark(m.index)) continue;
				if (name.startsWith('u-') || /x{2,}/.test(name)) continue;
				if (SCSS_META_ALLOW.has(name)) continue;
				if (JSON_SCHEMA_KEYS.has(name) || DOLLAR_API_ALLOW.has(name)) continue;
				if (name.endsWith('-') || line[m.index + m[0].length] === '*') continue;
				if (scssVars.has(name)) continue;
				const k = `${at}|$${name}`;
				if (seen.has(k)) continue;
				seen.add(k);
				err(`${at} 提到 SCSS 变量 $${name}，但 src/ 里没有定义它`);
			}

			// ③ 类名（警告级）
			const synthetic = SYNTHETIC_PATHS.some(x => r.includes(x));
			const classRe = synthetic ? /`\.([a-z][a-z0-9_-]*)`/g : /`\.([a-z][a-z0-9_-]*)`|class="([a-z][a-z0-9_ -]*)"/g;
			for (const m of line.matchAll(classRe)) {
				if (mark(m.index)) continue;
				const raw = m[1] || m[2] || '';
				for (const cls of raw.split(/\s+/).filter(Boolean)) {
					if (CLASS_ALLOW_PREFIX.test('.' + cls) || /x{2,}/.test(cls)) continue;
					if (NOT_A_CLASS.has(cls)) continue;
					if (PLACEHOLDER_CLASSES.has(cls.split('__')[0])) continue;
					if (classNames.has(cls)) continue;
					const k = `${at}|.${cls}`;
					if (seen.has(k)) continue;
					seen.add(k);
					warn(`${at} 提到类 .${cls}，但 src/ 的样式里没有它`);
				}
			}

			// ③-b 不带前导点的 `__` 类名（文档常写 `ahome__scroll` 而非 `.ahome__scroll`）；
			// 只查含 `__` 的名字（页面私有 BEM 约定，误报面小），裸名不查
			for (const m of line.matchAll(/`([a-z][a-z0-9]*(?:__[a-z0-9-]+)+)`/g)) {
				const cls = m[1];
				if (mark(m.index)) continue;
				if (/x{2,}/.test(cls)) continue;
				if (PLACEHOLDER_CLASSES.has(cls.split('__')[0])) continue;
				if (classNames.has(cls)) continue;
				const k = `${at}|.${cls}`;
				if (seen.has(k)) continue;
				seen.add(k);
				warn(`${at} 提到类 ${cls}（无前导点），但 src/ 的样式里没有它`);
			}

			// ④ 调用形 camelCase（警告级，≥2 个词才查）。
			// ⚠️ 弱判据：declared 收任意文件的局部 const/let/var，已删函数若与局部变量重名会假阴性；
			// 它只负责把「一眼假的调用」喊出来，不构成「这函数还在」的证明。
			for (const m of line.matchAll(/`([a-z][a-zA-Z0-9]*)\(\)`/g)) {
				const name = m[1];
				if (mark(m.index)) continue;
				const twoWords = /[a-z][A-Z]/.test(name) || name.includes('_');
				if (!twoWords) continue;
				if (CALL_ALLOWLIST.has(name) || declared.has(name)) continue;
				const k = `${at}|${name}()`;
				if (seen.has(k)) continue;
				seen.add(k);
				warn(`${at} 提到 ${name}()，但 src/ 里没有这个函数（已删？）`);
			}
		});
	}

	console.log(`[check-symbols] 扫 ${scanned} 个文件（真源 ${declared.size} 声明 / ${scssVars.size} SCSS 变量 / ${classNames.size} 类名 / ${allConfigNames.size} config 常量）`);
}

await checkSymbolExistence();

if (warnings.length) {
	console.warn(`[check-symbols] 警告 ${warnings.length} 条（非阻断）：`);
	for (const w of warnings) console.warn('  - ' + w);
}
if (errors.length) {
	console.error(`[check-symbols] 发现 ${errors.length} 条失效符号：`);
	for (const e of errors) console.error('  - ' + e);
	process.exit(1);
}
console.log('[check-symbols] 符号存在性检查通过');