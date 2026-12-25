# CLAUDE.md — 系统总状态（B 端管理模板）

> **本文件是唯一常驻上下文，只放「每次会话都要知道」的信息**（≤12KB，`check:docs` 机器守卫；
> 超限先分流到按需文档，不许调上限）。历史叙述、逐页口径、逐版明细一律不写进来，按需去查：

| 要查什么 | 去哪 |
|---|---|
| 命令速查 / 工作流入口 | `.claude/QUICK_START.md`（≤4KB） |
| 关联仓 / 契约真相源 / 构建矩阵 | `.claude/project-meta/projects.md` |
| 机制现况（请求链/登录态/守卫/样式/mock） | `.claude/project-meta/architecture.md`；成因见 `.claude/memory/architecture.md` |
| 某业务/某页面的行为与隐性口径 | `.claude/project-meta/modules/<模块>/business-logic.md` |
| 组件清单 / props / UI Kit 验收口径 | `.claude/project-meta/ui-kit.md`（演示页：`pages-sub/showcase`） |
| 某版本的决策、被否方案、真机待验项 | `.claude/project-meta/versions/vN/` |
| 硬性「必须 / 禁止」 | `.claude/skills/rule-*` 的「硬性禁令」小节（唯一权威，本文件不复述） |
| 评审规程 | `.claude/project-meta/review-process.md` + `.claude/agents/reviewer.md` |
| 后端契约 | 后端仓 `go_project_template` 的 versions/vN/api-*.md + `internal/route/verification.go` + `internal/conf/err_code.go` |

---

## 项目简介

`wxapp_admin_template` —— 可复制的 uni-app（Vue3 + Vite）**B 端管理**小程序 / H5 / App 模板。
保留请求链、登录态、权限菜单、页面准入、上传、样式三层、50 个 `app-*` 组件(+3 遗留件)与 `.claude` 工程系统。
**不含业务页面/接口/字典**；`pages/demo/*`、`api/demo.js`、`config/demo.js`、`src/mock/` 是可删示例。

- `bash init.sh` 改名换占位后开始新业务；接真后端必做清单见工程根 `README.md`
- 业务模块文档范本：`.claude/project-meta/modules/demo/`（新模块照它建档）
- ⚠️ 不要凭印象写代码：看似「该有」的业务代码都不存在，基础设施写法有大量非显然的 why——先 grep 再写

### 关键运行开关

| 开关 | 位置 | 说明 |
|---|---|---|
| `DEMO_MODE` | `config/app.js`（读 `VITE_DEMO_MODE`） | 登录/绑定不请求网络，写演示会话；**development 白名单，生产误开启动即抛** |
| `USE_MOCK` | `config/mock.js`（读 `VITE_USE_MOCK`） | demo 数据域离线（门面换源，只模拟成功信封）；护栏同上 |
| `source` | `config/app.js` | B 端小程序 `1001`（网页 B `0101`，C 端 `1010`）；换 source 必须换密钥 |
| `edition` | `config/app.js` | 后端 `EditionList` 未登记则全部接口被拒 |
| `VITE_API_KEY` | `.env.*.local`（不进 git） | 签名密钥，按 source 向后端线下领取 |
| 权限码 | `config/dict.js` + `config/access.js` | 演示用 `PERM_DEMO_*`，接真项目整体替换 |

---

## 技术栈与构建

| 层级 | 技术 |
|---|---|
| 跨端框架 | uni-app 3.x（Vue 3.4 SFC `<script setup>`，JavaScript 非 TS；业务代码全在 `src/`，`@/` = `src/`） |
| UI | uview-plus（`src/uni_modules/` 整包**勿手改**）+ 自有 `app-*` 组件（easycom 免 import） |
| 状态 | Vue 3 Reactivity（`store/`，不上 Vuex/Pinia；store 都是视图，真相源在 storage 与服务端） |
| 请求 | `services/http/`（签名 / 40005 单飞重登重放 / 错误码守卫 / ApiError 归一） |
| 样式 | SCSS + Token（`common/css/theme.scss` 唯一值源）+ ColorUI 原子类 + scaffold 版式块 |
| 测试 | 无框架（未装 vitest/jest）；验证 = 双端 verify + check 链 + 手工清单 |

- 开发 `npm run dev:*`（watch）→ `dist/dev/<平台>`；**真机联调只导 `dist/dev/mp-weixin`**
- **编译验证：每批改动必跑双端 `verify:*` + `npm run check`**（2026-12-25 用户定版）→ `dist/build/<平台>`
- 发布 `npm run build:*`（production，前置 check_env）→ **同一目录，后跑覆盖前跑**；发布前最后一步必须是 `build:*`
- `build:*` 与装依赖**需用户本轮明确要求**；verify 与 check 链已放行；未执行的验证如实写「未执行」
- `VITE_API_KEY` 只在 `.env.*.local`；production 包签不出合法请求，不能用于联调

---

## 系统架构

```
页面层      pages/                  → 调 api、渲染、反馈（业务逻辑不进页面）
复用层      composables/            → 一个能力一个 hook（useList / usePageGuard / useModal…）
接口层      api/                    → 业务域名词 → HTTP；签名 (params|data, options)
基础层      services/ store/        → 签名 / 登录 / 路由 / 准入 / 弹窗 / 多端 / 跨页状态
配置层      config/ utils/          → 环境、常量、字典、endpoints、access、theme、纯函数
分包        pages-sub/              → showcase 组件演示 + region-picker（按需下载）
```

- 依赖只能向下；禁止反向调用与同级循环依赖；唯一合法解法是注册模式
  （session 向 http 注册 authHandler、guards 向 http/guard 注册动作；`main.js` 两条副作用 import 不可删）
- **两道门**：登录门 `requireAdminLogin`（onShow）→ 权限门 `requirePageAccess`（onLoad）；
  页面标准写法一行 `usePageGuard({ path, onReady })`。配置唯一处 `config/access.js`，
  判据唯一处 `services/pageAccess.js`；守卫只登记 2 枚（50008/58004），判据见 rule-session-guards
- demo 域取数经 `mock/index.js` 门面换源（`USE_MOCK` 单闸口）；机制详见 `project-meta/architecture.md`

### 组件优先（2026-12 定版）

- 做页面前先查 `src/components` 与 `ui-kit.md`，有现成 `app-*` 必须复用；没有才新建
- 同一结构出现 ≥2 次或带交互/状态 → 抽 UI Kit（可移植）/ App Shell（项目级）；禁止复制 markup/CSS 到第二页
- 新组件登记 `ui-kit.md` + `rule-ui-components`，并在 `pages-sub/showcase` 加示例（`check:components` 守卫）

---

## 请求方式约定（硬约束，2026-11-26 定版：表单，不是 JSON）

- 读接口 `curl.get(url, params, options)`；业务写/查询 `curl.post(url, data, options)`（form-urlencoded）；
  上传 `curl.upload`（multipart，一次一个文件）。**不提供 postJSON**
- api 方法签名统一 `(params|data, options)` 且 options 原样透传（`check:api` 静态校验）
- 响应统一 `{code,msg,data}`，`code=0` 成功；缺 code 按「响应格式异常」抛错；
  第三方 JSON 接口只能在 api 层显式 `request({ contentType:'application/json', rawResponse:true })`
- 数组字段逗号串（`role_ids=2,3`，`joinIdsParam`），禁止 `key[]=`；GET/POST 序列化已统一
- 路径一律先登记 `config/endpoints.js` 再在 `api/<域>.js` 包方法；页面禁止路径字符串
- 除 `services/http/transport.js` 外禁止裸调 `uni.request`/`uni.uploadFile`（`check:http` 守卫）
- 登录/绑定接口必传 `{ authRetry:false }`；装饰位模块必传 `{ guard:false }`（判据见 rule-session-guards）

### 与后端的契约（真源 `go_project_template`）

| 项 | 值 |
|---|---|
| 响应 | HTTP 恒 200 + `{code,msg,data}` |
| 签名头 | `source/timestamp/sign/random/edition/token/userid`；`sign = UPPER(MD5("Source=..&TimeStamp=..&Key=..&Weight=<random>"))` |
| 登录态 | 微信静默登录 `admin/login/login`；`admin_info.id` = userid 头；40005 → 单飞重登 → 重放一次 |
| RBAC | `58001–58006` 本项目标准码（2026-11-26 定版）：58001 未绑定 → 跳 `pages/bind`（流程分支非错误）；绑定响应与登录相同 |
| 分页 | `page`/`page_size`；`data.list` / `data.total` |
| 错误码 | 40005 登录失效 · 40102 无权限（就地处置）· 40205 频控 · 50008 禁用 / 58004 未配角色（全局守卫弹框）· 58003/58005/58006 绑定分支（就地） |
| 联调旁路 | `VITE_SOURCE` 覆盖 source；`VITE_DEVELOP_BYPASS=develop` 免签名（前端 `!isProd` + 后端双护栏，生产留空） |

---

## 目录结构（根 = 构建配置；业务在 `src/`）

```
api/              接口层（登录/绑定不在这里——走 services/session）
components/       app-* 组件（easycom；跨分包共用件必须放主包）
composables/      跨页能力；页面私有的放 pages/<模块>/composables/
config/           ★ access.js = 访问配置唯一真源；endpoints/dict = 契约代码真源
mock/             演示数据层（USE_MOCK 门面换源）
pages/            主包页面（第一项是启动页）
pages-sub/        分包（showcase / region-picker；pages.json 的 subPackages + preloadRule）
services/         ★ pageAccess（准入判据）· listDirty（返回刷新）· uploader（端差异收口）
store/            user / modal / loading / toast（都是视图）
styles/ common/css/  scaffold 版式块 / 全局样式 / theme.scss ★ token 唯一真源
utils/            纯函数（无副作用、不 import 上层）
scripts/          check-* 机器闸门（npm run check 全链）
.claude/          skills(rule-*) · project-meta(知识库/版本/评审) · agents/reviewer.md · templates · checks · memory
```

新页面必须成对登记 `config/access.js` + `src/pages.json`（`check:access` 守卫）；
加 tabBar 必须同步 `services/route.js` 的 `TAB_PAGES`。

---

## Rule-Skills（`.claude/skills/`）

按需触发，不常驻上下文。**正文里写「见另一个 skill」不会自动加载，需显式调用。**
触发查表唯一真源：`.claude/project-meta/skills-index.md`（13 个 `rule-*`；本文件不复述表格，防双写漂移）。
非 rule 类：`project-dev`（开发主入口）、`design-preview`（设计稿）。

---

## 工程禁忌（真踩过、会直接出错）

1. **构建产物别搞混**：真机包只来自 `dist/dev`；发布前最后一步必须是 `build:*`
2. **页面里禁止 `#ifdef`**，端差异收在 `services/platform.js`
3. **禁手写 `env(safe-area-inset-*)`**：用 `$safe-bottom`/`$safe-top`；`calc(...env...)` 前必有一行不含 env 的同属性回退
4. **组件类名 ≥3 字母 + 语义前缀**，先 grep ColorUI 类名（`.fr{float:right}` 曾打乱整个表单）
5. **`u-popup` 根节点自带 `flex:1`**，scaffold 已统一 `flex:none !important`，别再逐页包宿主
6. **跨分包共用件必须提升主包 `components/app-*`**，分包之间禁止互引
7. **改样式只改 `theme.scss`**（+ `config/theme.js` 镜像）；`pages.json` 窗口底色与根 `index.html` 是读不到 SCSS 的两处字面量同步点
8. **C 端仓是另一套视觉（HUD 薄荷白）**：theme/scaffold 不互同步；组件移植色值随本仓 token 自动跟色
9. **密钥/token/完整手机号不进代码、日志、git**；手机号渲染必脱敏（`maskMobile`）；例外须在 rule-security 登记
10. **`versions/` 与 `modules/*/changelog.md` 是历史，不回头改写**（口径变化写新记录）
11. **禁止提交 `.env.*.local`、`dist/`、`unpackage/`、`.idea/`（白名单除外）、会话 marker**（清单见 .gitignore）
12. **金额/时间用后端成品串**，前端不重算；缺值印 `--`，未知档 fail-closed

---

## 变更记录策略

每个版本在 `versions/vN/` 建档（**例外**：纯样式/文案小版本免建目录，模块 changelog 照记、链接写 `—`）：

- `requirement.md`（需求与决策）+ `CHANGELOG.md`（变更记录与代码变更表）；契约更新留档 `api-*.md`
- 涉及模块 `changelog.md` 追加一行；含代码看不出的隐性口径 → 同步 `business-logic.md`（`last-updated`）
- 代码写完、双端 verify + check 通过后回填 CHANGELOG 与 requirement 最终口径
- 评审走 review-process.md（报告 `versions/vN/review.md`，结论回填 CHANGELOG）
- 收尾把 `git rev-parse HEAD` 写入 `.claude/project-meta/.last-sync`
- commit 第一行 `<type>: <变更> —— <why>`；**结构/规则变更必须同轮更新本文件**，`npm run check` 不通过即系统损坏

## 输出规范

- 注释与文档用中文，注释解释 **why**；引用代码位置 `src/xxx/yyy.js:42`
- 不确定就写「待确认」并登记；禁止编造字段名/错误码/接口路径
- 默认不执行测试（除非用户明确要求）；构建口径见上文「技术栈与构建」