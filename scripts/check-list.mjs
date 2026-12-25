#!/usr/bin/env node
// ---------------------------------------------------------------------------
// ★ B 端特有闸门：列表「返回刷新」脏标记一致性（自 check_system.mjs 第 8 项拆出，2026-12-25）
// 这两条约定**没有任何运行时反馈**，只能静态拦：
//   ① 列表能进子页却没接脏标记 → 子页写成功返回后列表吃旧快照；
//   ② refreshOnReturn:true 漏 dirtyKey → 退化成「每次返回都 reload」，
//      什么都没改的返回也整体替换列表。
// ⚠️ 白名单：列表能进的子页**只读**（不改数据）时本来就不该标脏——登记在下面并写明原因；
//    不要改成 warning（静音等于没有检查）。
// 运行：npm run check:list
// ---------------------------------------------------------------------------
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const errors = [];

const LIST_READONLY_CHILD_ALLOW = new Map([
	// 模板内当前没有「列表 → 只读子页」的页面。
	// 新项目新增这类页面时在此登记并写明原因；不要改成 warning。
]);

const LIST_CALL = /\b(?:useList|useAccountLogs)\s*\(/;
const CHILD_NAV = /\broute\.to\s*\(/;
const DIRTY_PARTICIPATE = /\bdirtyKey\b|\bconsumeListDirty\s*\(|\bclearListDirty\s*\(/;

function walk(dir) {
	if (!fs.existsSync(dir)) return [];
	const out = [];
	for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
		const full = path.join(dir, entry.name);
		if (entry.isDirectory()) out.push(...walk(full));
		else if (/\.(vue|js)$/.test(entry.name)) out.push(full);
	}
	return out;
}

const files = [...walk(path.join(root, 'src/pages')), ...walk(path.join(root, 'src/composables'))];
let scanned = 0;
for (const file of files) {
	const src = fs.readFileSync(file, 'utf8');
	if (!LIST_CALL.test(src)) continue;
	scanned += 1;
	const r = path.relative(root, file);

	const usesChildNav = CHILD_NAV.test(src) && !LIST_READONLY_CHILD_ALLOW.has(r);
	if (usesChildNav && !DIRTY_PARTICIPATE.test(src)) {
		errors.push(
			`${r} 用了分页列表且会跳子页，但没接脏标记（dirtyKey / consumeListDirty）。` +
			'能改数据的子页要在写成功后 markListDirty；子页只读请登记 scripts/check-list.mjs 的白名单并写明原因'
		);
	}
	if (/refreshOnReturn\s*:\s*true/.test(src) && !/\bdirtyKey\b/.test(src)) {
		errors.push(`${r} 传了 refreshOnReturn: true 却没给 dirtyKey —— 会退化成「每次返回都 reload」`);
	}
}

if (errors.length) {
	console.error('[check-list] 脏标记一致性未通过：');
	for (const e of errors) console.error('  - ' + e);
	process.exit(1);
}
console.log(`[check-list] 脏标记一致性通过（扫描 ${scanned} 个列表文件，白名单 ${LIST_READONLY_CHILD_ALLOW.size} 条）`);