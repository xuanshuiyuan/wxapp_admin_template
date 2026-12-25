// ---------------------------------------------------------------------------
// 演示数据域总开关（2026-12-25 v1.1.0 自 C 仓回灌门面模式，护栏用本仓口径）。
//
// VITE_USE_MOCK = true  → demo 数据域（列表 / 创建 / 删除）走 src/mock/ 本地演示数据，
//                         后端未启动也能跑通业务链路；数据在内存态，刷新即重置。
// VITE_USE_MOCK = false → 走真实接口（api/demo.js → 后端模板 demo 模块）。
//
// ★ 与 DEMO_MODE 互补不替代：DEMO_MODE 管登录会话/权限快照（config/demo.js），
//   USE_MOCK 管 demo 数据域 CRUD（src/mock/ 门面换源）。两者可独立开关。
// ★ 护栏用本仓口径（强于 C 仓的硬编码常量）：环境变量驱动 + development 白名单，
//   生产/自定义 --mode 误开**启动即抛**；isProd 再兜一道（双护栏，闸口收口本文件一处）。
// ⚠️ mock 只模拟成功信封：错误码 / 全局守卫的联调必须切回真实接口验证。
// ---------------------------------------------------------------------------

import { isProd } from './env';

const RAW_USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';

// 守卫专用变量**不做 fallback**：漏写 VITE_APP_ENV 时按未知环境 fail-closed（宁可起不来）
const APP_ENV = import.meta.env.VITE_APP_ENV || '';
if (RAW_USE_MOCK && APP_ENV !== 'development') {
	throw new Error(`VITE_USE_MOCK=true 只允许在 development 环境（当前 ${APP_ENV || '未设置'}）`);
}

export const USE_MOCK = RAW_USE_MOCK && !isProd;