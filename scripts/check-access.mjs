#!/usr/bin/env node
// ---------------------------------------------------------------------------
// ★ B 端特有闸门：路由一致性（自 check_system.mjs 第 7 项拆出，2026-12-25）
//   src/config/access.js 的 PAGE_* ⟷ src/pages.json 的注册页面必须一一对应。
//   页面清单的真相源在配置里，两处不同步会让页面**跳不过去**（无运行时反馈，只能静态拦）。
// 运行：npm run check:access
// ---------------------------------------------------------------------------
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const errors = [];

// pages.json 允许注释（uni-app 约定），JSON.parse 前先剥掉
function stripJsonComments(text) {
	let out = '';
	let inStr = false;
	let quote = '';
	for (let i = 0; i < text.length; i++) {
		const c = text[i];
		const next = text[i + 1];
		if (inStr) {
			out += c;
			if (c === '\\') { out += next === undefined ? '' : next; i++; continue; }
			if (c === quote) inStr = false;
			continue;
		}
		if (c === '"' || c === "'") { inStr = true; quote = c; out += c; continue; }
		if (c === '/' && next === '/') { while (i < text.length && text[i] !== '\n') i++; out += '\n'; continue; }
		if (c === '/' && next === '*') {
			i += 2;
			while (i < text.length && !(text[i] === '*' && text[i + 1] === '/')) i++;
			i++;
			continue;
		}
		out += c;
	}
	return out;
}

// ⚠️ 两边的写法**故意不同**，比对前必须归一：config/access.js 的常量带前导斜杠
//（route.normalize 按"可带可不带"设计），而 pages.json 的 path 不带（uni-app 规定）。
const norm = p => String(p).replace(/^\/+/, '').replace(/\/+$/, '');

const accessSrc = fs.readFileSync(path.join(root, 'src/config/access.js'), 'utf8');
const declared = new Map(); // 归一后路径 → 常量名
for (const m of accessSrc.matchAll(/export\s+const\s+(PAGE_[A-Z0-9_]+)\s*=\s*'([^']+)'/g)) {
	declared.set(norm(m[2]), m[1]);
}
if (declared.size === 0) {
	console.error('[check-access] src/config/access.js 里一个 PAGE_* 路径常量都没有（改名了？正则没跟上？）');
	process.exit(1);
}

let manifest;
try {
	manifest = JSON.parse(stripJsonComments(fs.readFileSync(path.join(root, 'src/pages.json'), 'utf8')));
} catch (e) {
	console.error(`[check-access] src/pages.json 剥注释后仍不是合法 JSON：${e.message}`);
	process.exit(1);
}

const registered = new Set();
for (const p of manifest.pages || []) if (p && p.path) registered.add(norm(p.path));
// 分包一并比对（root + path 拼全路径）
for (const sp of manifest.subPackages || []) {
	const spRoot = sp && sp.root ? `${norm(sp.root)}/` : '';
	for (const p of (sp && sp.pages) || []) if (p && p.path) registered.add(`${spRoot}${norm(p.path)}`);
}

for (const [p, name] of declared) {
	if (!registered.has(p)) {
		errors.push(`config/access.js 声明了 ${name} = '/${p}'，但 src/pages.json 没注册这个页面（跳转会失败）`);
	}
}
for (const p of registered) {
	if (!declared.has(p)) {
		errors.push(`src/pages.json 注册了 '${p}'，但 config/access.js 没有对应的 PAGE_* 常量`);
	}
}

if (errors.length) {
	console.error('[check-access] 路由一致性未通过：');
	for (const e of errors) console.error('  - ' + e);
	process.exit(1);
}
console.log(`[check-access] 路由一致性通过（access.js 声明 ${declared.size} 页 ⟷ pages.json 注册 ${registered.size} 页）`);