// ---------------------------------------------------------------------------
// demo 域统一取数口（页面唯一入口，2026-12-25 v1.1.0 自 C 仓回灌门面换源模式）。
//
//   import { demoApi } from '@/mock'
//
// USE_MOCK = true  → src/mock/demo.js 的演示数据（返回形态与 curl 一致）
// USE_MOCK = false → src/api/demo.js 的真实接口
//
// 页面永远拿到 {code,msg,data} 信封，不感知 mock / 真实接口的差异；
// 切换数据源只改 .env 的 VITE_USE_MOCK，页面与 api 签名都不用动。
// **请求链一行不改**：这是 api 门面换源，不是请求层拦截。
//
// 新增真实业务域：需要演示数据时照 demo 抄（mock/<域>.js + 在此登记），
// 不需要时页面直接 import '@/api'，不强行经过本层。
// 登录/绑定会话的演示由 DEMO_MODE 承担（services/session.js），与本层互补。
// ---------------------------------------------------------------------------

import { USE_MOCK } from '@/config/mock';
import { demoApi as realDemoApi } from '@/api';
import { mockDemoApi } from './demo';

export const demoApi = USE_MOCK ? mockDemoApi : realDemoApi;

export default demoApi;