#!/usr/bin/env node
// ---------------------------------------------------------------------------
// HTTP 请求层自检（2026-11-26 定版，2026-12-25 自 C 仓回灌并按本仓口径适配）：
//   · 业务代码禁止绕过 services/http 直接调 uni.request / uni.uploadFile；
//   · 禁止 postJSON（后端统一表单解码，curl 不提供该入口）；
//   · 第三方 JSON 接口的唯一合法形态：api 层显式 request({ contentType:'application/json',
//     rawResponse:true })（rule-request-chain 定版）——api/ 目录外出现 JSON contentType 即违规，
//     api/ 目录内必须同文件带 rawResponse 才算登记过的例外。
// 运行：npm run check:http
// ---------------------------------------------------------------------------
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const src = path.join(root, 'src');
const allowDir = path.join(src, 'services/http');
const apiDir = path.join(src, 'api');
const errors = [];

function walk(dir) {
	for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
		const full = path.join(dir, entry.name);
		if (full === allowDir) continue;
		if (entry.name === 'uni_modules') continue;
		if (entry.isDirectory()) walk(full);
		else if (/\.(js|vue)$/.test(entry.name)) check(full);
	}
}

function check(file) {
	const text = fs.readFileSync(file, 'utf8');
	const rel = path.relative(root, file);
	const inApi = path.dirname(file) === apiDir;
	const lines = text.split('\n');
	lines.forEach((line, i) => {
		// 注释行豁免（与旧 check_system 口径对齐）：文档性提及「别直接 uni.request」不是违规
		if (/^\s*(\/\/|\*|\/\*)/.test(line)) return;
		if (/uni\.(request|uploadFile)\s*\(/.test(line)) {
			errors.push(`${rel}:${i + 1}: 绕过请求层直接调用 uni.${line.includes('uploadFile') ? 'uploadFile' : 'request'}`);
		}
		if (/\bpostJSON\b/.test(line)) {
			errors.push(`${rel}:${i + 1}: 出现 postJSON（定版只允许表单，curl 无此入口）`);
		}
		if (/contentType\s*:\s*['"]application\/json/.test(line)) {
			if (!inApi) {
				errors.push(`${rel}:${i + 1}: JSON contentType 只允许在 api 层显式登记（rule-request-chain）`);
			} else if (!text.includes('rawResponse')) {
				errors.push(`${rel}:${i + 1}: api 层 JSON 接口必须同文件显式 rawResponse:true（第三方裸响应例外）`);
			}
		}
	});
}

walk(src);

if (errors.length) {
	console.error(`[check-http] 发现 ${errors.length} 条违规：`);
	for (const e of errors) console.error(`  - ${e}`);
	process.exit(1);
}
console.log('[check-http] 请求层自检通过（form / get / upload，无绕过）');