#!/usr/bin/env node
// ---------------------------------------------------------------------------
// 文档引用存在性检查（2026-12-25 自 C 仓回灌，路径口径按本仓适配）：
// 扫描 .claude/**/*.md，抽出反引号里的代码路径/组件名/theme 键，断言本仓真实存在。
// 目的：防止规则文档漂移成「幽灵引用」。
//
// 只检查明确写成代码路径/组件 token 的引用；自然语言不检查。
// 运行：npm run check:refs
// ---------------------------------------------------------------------------
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const errors = [];

function walk(dir) {
	if (!fs.existsSync(dir)) return [];
	const out = [];
	for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
		const full = path.join(dir, entry.name);
		if (entry.isDirectory()) out.push(...walk(full));
		else if (entry.name.endsWith('.md')) out.push(full);
	}
	return out;
}

const files = walk(path.join(root, '.claude'));
const themeJs = fs.readFileSync(path.join(root, 'src/config/theme.js'), 'utf8');
const themeKeys = new Set([...themeJs.matchAll(/^\s*(\w+)\s*:/gm)].map(m => m[1]));

function resolvePath(token) {
	// 去掉 Markdown 里常见的 `file:line` / `file:1-2` 后缀；含括号/空格的 token 是代码片段，不是路径
	let clean = token.split(' ')[0].replace(/[.,;)]+$/, '');
	clean = clean.replace(/:\d+(-\d+)?.*$/, '');
	if (!clean || /[<>{}*…()`]/.test(clean)) return null;
	// xxx / yyy 是文档的元变量占位（`src/xxx/yyy.js` 这类「引用格式示例」），不是真实路径断言
	if (/xxx|yyy/.test(clean)) return null;
	// docs/ 是本机留存的设计/架构文档（.gitignore 忽略），不属于仓库引用检查范围
	if (clean.startsWith('docs/')) return null;
	// versions/vN 是版本目录模板占位，不对应具体目录
	if (clean.includes('versions/vN')) return null;
	// .claude/rules/ 已于 2026-11-16 整体迁入 rule-skill 并删除；各 skill「来源」节保留的是
	// **历史出处**（正文已声明「不是可读路径」），不参与当前引用检查
	if (clean.startsWith('.claude/rules/')) return null;
	// 裸分层目录名（`api/` `mock/` 这类单段 + 斜杠）是架构层词汇（「零 api/ services/ 依赖」），
	// 不是具体路径断言；具体路径（两段以上）照常检查
	if (/^[a-z][a-z0-9-]*\/$/.test(clean)) return null;
	let base = '';
	if (clean.startsWith('src/') || clean.startsWith('.claude/') || clean.startsWith('scripts/')) base = clean;
	else if (/^(api|components|composables|config|mock|pages|pages-sub|services|store|styles|utils|common|static)\//.test(clean)) base = `src/${clean}`;
	else return null;
	const candidates = [
		base,
		`${base}.js`,
		`${base}.vue`,
		`${base}/index.js`,
		`${base}/index.vue`
	];
	return { token: clean, ok: candidates.some(p => fs.existsSync(path.join(root, p))) };
}

for (const file of files) {
	const rel = path.relative(root, file);
	// versions/ 是历史评审/需求档案，里面的旧路径与 file:line 是当时快照，不参与当前引用检查
	if (rel.includes('/versions/') || rel.includes(path.sep + 'versions' + path.sep)) continue;
	// templates/ 与 examples/ 本身就是骨架与示例（同 check-symbols 的 SYNTHETIC_PATHS 口径）：
	// 其占位组件名 / 源工程示例路径不是对本仓的断言
	if (rel.includes(path.join('.claude', 'templates')) || rel.includes(path.join('.claude', 'examples'))) continue;
	const text = fs.readFileSync(file, 'utf8');
	for (const m of text.matchAll(/`([^`\n]+)`/g)) {
		const token = m[1].trim();

		// 组件名：`<app-xxx />` 或 `app-xxx`
		const comp = /^(?:<)?(app-[a-z0-9-]+)(?:\s*\/?>)?$/.exec(token);
		if (comp) {
			const name = comp[1];
			if (!fs.existsSync(path.join(root, 'src/components', name, `${name}.vue`))) {
				errors.push(`${rel}: 组件不存在 src/components/${name}/${name}.vue`);
			}
			continue;
		}

		// theme 键：theme.xxx
		const theme = /^theme\.(\w+)$/.exec(token);
		// theme.scss / theme.js 是文件名，不是 theme.js 的键
		if (theme && !['scss', 'js'].includes(theme[1]) && !themeKeys.has(theme[1])) {
			errors.push(`${rel}: theme.${theme[1]} 不在 src/config/theme.js`);
			continue;
		}

		const r = resolvePath(token);
		if (r && !r.ok) errors.push(`${rel}: 路径不存在 ${r.token}`);
	}
}

// ---------------------------------------------------------------------------
// ★ 陈旧值黑名单（自旧 check_system 第 9 项迁入，2026-12-25 评审 P1-3：退役时丢失属闸门倒退）：
// 文档里出现「旧端口 / 已删文件 / 悬空编号 / 旧 skill 名」即漂移——不会让构建失败，只会误导接手的人。
// 行级豁免：带「旧名|已删|不存在|历史|迁移」的句子是说明性提及（来源、迁移记录），不是漂移。
// 排除：versions/（历史档案）、changelog.md / bug_history.md（记录过去，必然提到当时的值）。
// 附注：旧 check_system 的「空文件禁令」随退役不再检查——versions/.gitkeep 是有意的空占位文件。
// ---------------------------------------------------------------------------
const STALE_VALUES = [
	[/localhost:15200/, '旧端口 15200（本仓开发端口是 15000）'],
	[/\brule-style-css\b/, '旧 skill 名 rule-style-css（现为 rule-style-tokens）'],
	[/modules\/login/, '引用已删除的 modules/login'],
	[/memory\/api_conventions\.md/, '引用已删除的 memory/api_conventions.md'],
	[/memory\/business_rules\.md/, '引用已删除的 memory/business_rules.md'],
	[/\bBUG-00[2-7]\b/, '引用了不存在的 BUG-00x 编号（本仓只有 BUG-001/008）'],
	[/\bK-0[1237]\b/, '引用了不存在的 K-0x 编号'],
	[/PAGE_LEDGER_/, '引用已删除的 PAGE_LEDGER_* 常量']
];

function walkExt(dir, exts) {
	if (!fs.existsSync(dir)) return [];
	const out = [];
	for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
		const full = path.join(dir, entry.name);
		if (entry.isDirectory()) out.push(...walkExt(full, exts));
		else if (exts.some(e => entry.name.endsWith(e))) out.push(full);
	}
	return out;
}

for (const file of walkExt(path.join(root, '.claude'), ['.md', '.yaml', '.json'])) {
	const rel = path.relative(root, file);
	if (rel.includes(path.sep + 'versions' + path.sep)) continue;
	if (rel.endsWith('changelog.md') || rel.endsWith('bug_history.md')) continue;
	const text = fs.readFileSync(file, 'utf8');
	text.split('\n').forEach((line, i) => {
		for (const [re, msg] of STALE_VALUES) {
			if (!re.test(line)) continue;
			if (/旧名|已删|不存在|历史|迁移/.test(line)) continue;
			errors.push(`${rel}:${i + 1} ${msg}`);
		}
	});
}

if (errors.length) {
	console.error(`[check-refs] 发现 ${errors.length} 条失效引用/陈旧值：`);
	for (const e of errors) console.error(`  - ${e}`);
	process.exit(1);
}
console.log('[check-refs] 文档引用 + 陈旧值黑名单检查通过');