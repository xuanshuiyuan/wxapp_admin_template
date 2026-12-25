#!/usr/bin/env node
// ---------------------------------------------------------------------------
// 组件登记漂移守卫（2026-12-25 自 C 仓回灌；showcase 路径按本仓 pages-sub 口径）：
//   1. src/components/ 下每个 app-* 组件必须在 .claude/project-meta/ui-kit.md 登记；
//   2. 每个组件必须在 src/pages-sub/showcase/index.vue 登记演示：UI Kit 写标签示例，
//      App Shell（navbar/tabbar/modal/toast/loading/refresher）由 app-hud-page 统一挂载、
//      模板遗留件（brand/bottom-bar/uploader）不在选型清单——后两种以文字说明呈现即可，
//      按组件名出现判定；
//   3. 组件目录必须含同名 .vue 文件（easycom 契约：目录名=文件名=标签名）。
// 新组件的登记闭环见 CLAUDE.md「组件优先」：抽组件 → ui-kit.md + rule-ui-components → showcase 示例。
// 运行：npm run check:components
// ---------------------------------------------------------------------------
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const compDir = path.join(root, 'src/components');
const uiKitFile = path.join(root, '.claude/project-meta/ui-kit.md');
const showcaseFile = path.join(root, 'src/pages-sub/showcase/index.vue');
const errors = [];

for (const f of [uiKitFile, showcaseFile]) {
	if (!fs.existsSync(f)) {
		console.error(`[check-components] 缺少必需文件：${path.relative(root, f)}`);
		process.exit(1);
	}
}
const uiKit = fs.readFileSync(uiKitFile, 'utf8');
const showcase = fs.readFileSync(showcaseFile, 'utf8');

// 边界匹配：app-icon 是 app-icon-button 的子串，纯 includes 会漏判「前者未登记」
const nameRe = name => new RegExp(`(?<![a-z0-9-])${name}(?![a-z0-9-])`);

const names = fs.readdirSync(compDir, { withFileTypes: true })
	.filter(e => e.isDirectory() && e.name.startsWith('app-'))
	.map(e => e.name);

for (const name of names) {
	if (!fs.existsSync(path.join(compDir, name, `${name}.vue`))) {
		errors.push(`src/components/${name}: 缺少同名 ${name}.vue（easycom 契约：目录名=文件名=标签名）`);
	}
	if (!nameRe(name).test(uiKit)) {
		errors.push(`${name}: 未在 .claude/project-meta/ui-kit.md 登记（新组件必须登记清单与契约）`);
	}
	if (!nameRe(name).test(showcase)) {
		errors.push(`${name}: 未在 src/pages-sub/showcase/index.vue 加示例或说明（登记闭环三件套之一）`);
	}
}

if (errors.length) {
	console.error('[check-components] 组件登记闭环检查未通过：');
	for (const e of errors) console.error('  - ' + e);
	process.exit(1);
}
console.log(`[check-components] 组件登记闭环检查通过（${names.length} 个 app-* 均已登记 ui-kit + showcase 示例）`);