# 系统架构（按需文档，2026-12-25 自 CLAUDE.md §3 下沉）

> 本文件是**机制现况**（怎么运作）；「为什么这样设计」见 `.claude/memory/architecture.md`（架构成因）。
> 规则正文（必须/禁止）在各 `skills/rule-*/SKILL.md` 的「硬性禁令」小节，本文件不复述。
> 最后同步：v1.1.0（2026-12-25）。

## 1. 分层与依赖方向

```
页面层    pages/             只做：调 api、渲染、反馈（收事件 → 调什么 → 渲染什么）
复用层    composables/       把一个能力封成 hook（useList / useModal / useAdminHome / usePageGuard）
接口层    api/               业务域名词 → HTTP（demoApi.list）；签名统一 (params|data, options)
基础层    services/          http(签名/传输/重登/错误) · session · route · storage
                             · toast · platform · guards · pageAccess · pickPage
                             · fieldEditor / regionPicker · uploader · listDirty · appUpdate
                             · location（预留）
          store/             跨页响应式状态（user / modal / loading / toast）——都是视图，
                             真相源在 storage 与服务端
配置层    config/            环境 · 常量 · 字典 · JS 侧色值 · endpoints 登记表
                             · access（★ 页面路径 + 入口/按钮清单 + PAGES 准入表）
                             · demo（演示会话）· mock（USE_MOCK 闸口，v1.1.0）
          utils/             纯函数（无副作用、无 import 上层）
```

- 依赖只能向下；禁止反向调用（services 不许 import api）、禁止同级循环依赖。
- 打破循环的唯一合法手段是**注册模式**：`services/session.js` 向 `http/request.js` 注册
  `authHandler`、`services/guards.js` 向 `http/guard.js` 注册业务码动作。
- `main.js` 两条副作用 import 不可删：`services/session` · `services/guards`。

## 2. 请求链路（唯一入口）

```
api/<域>.js  →  curl.get / post / upload
                    ↓
              request.js   补会话（isLogin 预检）→ 签名注入 → 发送 → HTTP 状态 → 业务码
                          → 40005 单飞重登并重放一次 → 全局守卫 → 错误归一为 ApiError
                    ↓
              transport.js  uni.request / uni.uploadFile（两种 transport 返回同形状）
```

- 签名头：`source / timestamp / sign / random / edition / token / userid`，
  `sign = MD5("Source=..&TimeStamp=..&Key=<apiKey>&Weight=<random>").toUpperCase()`；
  header 值统一字符串化（个别端对数字 header 处理不一致）。
- 失败永远抛 `ApiError`，按 `type` 分支：`network / http / business / auth / guard / unknown`。
- 关键 options：`{ toast:false }` 静默 · `{ loading:true }` 托管 loading ·
  `{ authRetry:false }`（登录/绑定必传）· `{ guard:false }` 豁免全局守卫。
- 请求前预检用 `storage.isLogin()`（过期感知，v1.1.0）：本地已知过期时先补会话，
  省一次注定 40005 的往返；无过期信息时与「有 token」等价。
- develop 旁路双护栏：后端仅 local/develop 接受 + 前端 `developBypass && !isProd`
  （`.env.local` 误配也带不进生产包，v1.1.0）。
- 联调开关：`VITE_SOURCE` 覆盖 source、`VITE_DEVELOP_BYPASS=develop` 跳过签名（生产留空）。
- 机器闸门：`npm run check:api`（两参透传/endpoints 登记）+ `check:http`（禁绕过/禁 postJSON）。

## 3. 登录态

1. **微信静默登录**（`admin/login/login`，wx.login 的 code 换 token）——由请求层与首屏页
   `onShow` 负责（无 token 自动补 + 40005 自动重登重放），用户无感。
2. **不是「登录即注册」**：没绑过回 `58001` —— 流程分支不是错误 → 清栈跳 `pages/bind`
   （手机号 + 密码绑定）。`58001–58006` 是本项目约定的 RBAC 标准码（2026-11-26 用户拍板）；
   后端模板未内置，新项目自建登录/绑定时沿用同一组码；换号段必须同步
   `config/dict.js` + `services/session.js` + `guards.js`。
3. 绑定成功不必再调登录接口（绑定响应与登录完全相同）。
4. **没有独立登录页**：登录是静默的，绑定页承接首次使用。
5. 会话结构是 `admin_info`（身份主键 `admin_info.id` = `userid` 头）；`permission`（权限点数组）
   入本地存储——入口/tab/按钮的显隐判据。⚠️ 权限是登录时快照，变更要重新登录才刷新；
   真正的防线在服务端。
6. **会话过期感知（v1.1.0）**：登录响应若带 `expires_in`（秒），storage 写入绝对过期时刻
   `expires_at`；`isLogin()` 提前 60s 判不可用。当前后端契约未下发该字段 → `expires_at=0`，
   行为与旧版完全一致；后端补发即自动生效。过期不在本地删——真实失效以 40005 单飞重登为准。
7. ⚠️ **`App.vue` 的 `onLaunch` 刻意不做登录**：登录失败要跳页，而 onLaunch 阶段首个页面
   还没创建，跳页在微信端不可靠 → 改由首屏 `onShow` 触发。
8. ★ **冷启动判定态**：微信把 `pages[0]` 钉死成启动页，未绑定者必然先渲染首页。
   首页按 `booted`（初值 = 同步判据 `sessionReady()`）分两套骨架：会话不完备时渲染
   「整屏极光 + 只含 app-brand 的玻璃卡 + 页脚」，与绑定页同一视觉基线，
   把那次整屏瞬切伪装成「启动画面 → 请你绑定」。
9. **两道门**：`requireAdminLogin()`（登录门，onShow，是否执行由 `PAGES.login` 决定）
   → `requirePageAccess(path, query)`（权限门，onLoad 一行）。
   页面标准写法是一行 `usePageGuard({ path, onReady })`，同时完成两道门与首次取数；
   手写等价语义时不要漏任何一道。配置唯一处 `src/config/access.js`，判据唯一处
   `src/services/pageAccess.js`；机器闸门 `npm run check:access`（access ↔ pages.json 对齐）。

## 4. 全局业务码守卫

「某业务码返回时做全局动作」由 `services/guards.js` 登记，命中后请求以
`ApiError(type='guard')` 终止且不 toast，页面 catch 到直接忽略。机制层带 busy 去重 + 1s 冷静期。
当前登记 **2 枚**（只弹框不跳页）：`50008` 账号已被禁用 / `58004` 未配角色权限。

⚠️ 其余业务码一律不进守卫（有意为之）：`40102` 无权限 · `40205` 频控 · `58003` 绑定频控 ·
`58005`/`58006` 绑定冲突等。判据只有一条：全局框会遮住用户正在填的表单/正在看的页面
→ 这些码必须**就地**处置（定位字段/置灰按钮/提示下一步/刷新列表/保持勾选）。
新增一个码 = 两步（`config/dict.js` 加常量 + `guards.js` 登记动作），页面层零改动。
守卫是全局行为，改动前须经用户确认。

## 5. 演示与 mock（两套开关，互补不替代）

| 开关 | 位置 | 覆盖面 | 护栏 |
|---|---|---|---|
| `DEMO_MODE` | `config/app.js`（读 `VITE_DEMO_MODE`） | 登录/绑定不请求网络，写 `config/demo.js` 演示会话（含 permission，权限菜单可跑）；业务接口仍走网络 | development 白名单，生产误开**启动即抛** + `check_env` 构建前拦截 |
| `USE_MOCK` | `config/mock.js`（读 `VITE_USE_MOCK`，v1.1.0） | demo 数据域 CRUD 离线（`src/mock/` 门面换源，页面从 `@/mock` import，信封与真实接口同形）；**只模拟成功信封**，错误码/守卫联调必须切回真实接口 | 同上白名单 + 启动即抛；闸口收口 `config/mock.js` 一处 |

请求链一行不改：mock 是 api 门面换源（`USE_MOCK ? mockApi : realApi`），不是请求层拦截。

## 6. 样式三层体系

```
common/css/theme.scss   ★ 唯一值源：只写 SCSS 变量，禁止写任何 CSS 规则
common/css/base.scss    页面默认 + 语义文字类 + 原子类
styles/scaffold.scss    通用版式块（.glass .card .stats .entry .rows .btn .field …）
                        + 流光玻璃视觉语言（极光渐变 / 玻璃拟态 / 骑缝）
common/css/main.css     ColorUI（只用布局/flex 与 .solid-* 边框原子类）
config/theme.js         theme.scss 的 JS 镜像（uview color prop 这类只收字符串的场景）
```

- 换主色/字号/间距只改 `theme.scss`（+ 同步 `config/theme.js` 镜像）。
- 读不到 SCSS 变量的两处同步点：`src/pages.json` 各页 `backgroundColor*` 与根 `index.html`
  的标题/主题色（JSON/HTML 只能各留一份字面量，见 theme.scss 头部同步清单）。
- 两种页面口径：**首屏/品牌页** = 极光渐变底 + 玻璃卡 + 白字（`navigationBarTextStyle: "white"`）；
  **二级页** = 白顶栏 + `#FAFAFE` 浅底 + 白卡 + 紫为唯一强调色，不上极光与玻璃。
- ⚠️ C 端仓（wxapp_c_template）是 HUD 薄荷白视觉体系，**theme/scaffold 不与其互同步**；
  组件移植只带组件自身 CSS 变量，色值随本仓 token 自动跟色。

## 7. 列表与返回刷新（v1.1.0 内核）

- `useList` 是 **latest-wins**：`reload` 强制覆盖在飞请求（requestSeq），旧响应/旧错误一律丢弃，
  只有最新请求收 loading——改筛选后不会闪现旧条件数据。
- `reload/refresh/loadMore` 返回 **boolean**（失败不外抛，靠返回值分辨成败）；
  `usePullRefresh` 以 `ok !== false` 决定要不要推进「最后更新」时刻（失败那次不推进）。
- 返回刷新口径不变：子页写成功后 `markListDirty`，列表页 `refreshOnReturn + dirtyKey`
  被标脏才 reload；机器闸门 `npm run check:list`。