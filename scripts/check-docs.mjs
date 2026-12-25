#!/usr/bin/env node
// ---------------------------------------------------------------------------
// 常驻上下文体量预算（机器守卫，2026-12-25 自 wxapp_c_template 回灌，源头 dxj_trivolt）：
//   · .claude/CLAUDE.md     ≤ 12KB —— 唯一常驻上下文，只放「每次会话都要知道」的信息
//   · .claude/QUICK_START.md ≤ 4KB —— 命令速查，只放命令与入口，不放规则正文
// 超限的处理方式只有一种：把内容分流到按需文档（skills / project-meta），
// 不许调高本文件的上限——上限一松，常驻上下文就会持续膨胀。
// 运行：npm run check:docs
// ---------------------------------------------------------------------------
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const errors = [];

const budgets = [
	{ file: '.claude/CLAUDE.md', limit: 12 * 1024 },
	{ file: '.claude/QUICK_START.md', limit: 4 * 1024 }
];

for (const { file, limit } of budgets) {
	const full = path.join(root, file);
	if (!fs.existsSync(full)) {
		errors.push(`${file}: 文件不存在（预算守卫要求该文件必须存在）`);
		continue;
	}
	const size = fs.statSync(full).size;
	if (size > limit) {
		errors.push(
			`${file}: ${size}B 超出预算 ${limit}B（${(size / 1024).toFixed(1)}KB > ${limit / 1024}KB）。` +
			'请把内容分流到 rule-skill / project-meta 按需文档，不要调高上限。'
		);
	}
}

if (errors.length) {
	console.error('[check-docs] 文档体量预算未通过：');
	for (const e of errors) console.error('  - ' + e);
	process.exit(1);
}
console.log('[check-docs] 文档体量预算检查通过（CLAUDE.md ≤12KB / QUICK_START ≤4KB）');