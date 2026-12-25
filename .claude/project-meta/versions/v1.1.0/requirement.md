# v1.1.0 需求档 —— 参考 wxapp_c_template 回灌架构/skill 优化与组件移植

> 定稿：2026-12-25。变更类型：优化 + 新组件/新机制（MINOR，照 C 仓同类重构先例）。
> 参考仓：`/home/xuanshuiyuan/data/www/xuanshuiyuan/wxapp_c_template`（下称 C 仓），
> 关键提交：`f26e9f9`（sign/oss 护栏）、`e622b63`（useList latest-wins）、
> `6f983f7`/`7716c97`（mock 层 + 常驻上下文预算）、`e776de4`（12 组件 + 5 演进）。
> 依据：三路只读探查报告（.claude 体系 / src 基础层 / 组件差异），结论已并入本档。

## 一句话目标

把 C 仓 12-25 演进成果回灌本仓：基础层修复与机制升级、18 个组件移植/演进、
`.claude` 体系照「常驻上下文预算 + 机器闸门」模式重构；**B 端契约与流光玻璃视觉体系不动**。

## 用户拍板口径（2026-12-25，本轮 AskUserQuestion 确认）

1. **agents/workflows 整体退役**：10 agents + 4 workflows 删除，只留轻量 `reviewer.md`
   （评审窗口角色口径）；流程真源收口 `project-meta/review-process.md` + project-dev；
   质量靠 `npm run check` 机器闸门。
2. **验证口径改为「每批完成跑双端 verify」**：`verify:mp-weixin` + `verify:h5` + check 链，
   不过不进下一批。红线 13 改为「verify 允许；`build:*` / 装依赖仍需用户确认」。
3. **mock 与 DEMO_MODE 共存**：DEMO_MODE 管会话/权限快照（现状不动）；
   新增 `config/mock.js` + `src/mock/` 门面换源管 demo 数据域。
   护栏用本仓口径：环境变量驱动 + development 白名单启动即抛（强于 C 的硬编码常量）。
4. **版本号 v1.1.0**（不升 MAJOR：对外契约——请求形态/错误码/页面路径——未破坏）。

## 方案口径（探查报告结论，已随总复盘向用户展示）

5. skill **不改名**（漂移成本大收益低），只回灌两点：「硬性禁令小节 = 唯一权威」声明 +
   「任务 → 该读哪个 skill」路由节。
6. **视觉不互抄**：theme.scss / scaffold.scss / base.scss **零同步**（C 是 HUD 薄荷白，
   本仓是流光玻璃极光紫；C 组件批次未动样式基建，本仓 token 全兼容零缺口）。
   navbar 返回键宽保留本仓 `$size-icon-button` 写法（C 硬编码 56rpx 不采纳）。
7. **保留本仓领先/特有件**：app-list-state（本仓多两处真机修复，C 落后）、app-form-row
   （wrap 兼容）、app-refresher（top prop + aurora 档）、app-tabbar（items 驱动 + FAB）；
   全部 B 端 services（pageAccess/listDirty/uploader/fieldEditor/pickPage/regionPicker/appUpdate）
   与 config（access/demo/runtime）、guards.js（50008/58004）、dict.js（5800x）、
   endpoints.js、session.js 主体、toast.js（并发标题更新精修版）、http/index.js、env.js。
8. platform 的 `openDocument` 签名保留本仓 `(url, fileTypeHint)`，不采纳 C 的 `(url, options)`。

## 执行批次（每批独立 commit + 双端 verify + check 链）

### 批次 1 · 基础层修复与演进
| 文件 | 动作 |
|---|---|
| `services/route.js` | **bug 必修**：`back()` 空栈兜底 `uni.relaunch`（不存在的 API）→ `uni.reLaunch({url})`；新增 `backTo(path)`（栈内弹回/否则 redirect） |
| `services/http/sign.js` | header 值字符串化；develop 旁路加 `&& !isProd` 前端硬护栏；保留 sourceOverride |
| `utils/oss.js` | ossHost 未配置返回空串 + console.warn（防相对路径 404） |
| `composables/useList.js` | 换 C 的 latest-wins requestSeq 内核 + reload/refresh/loadMore 返回 boolean + hasItems；**保留本仓 refreshOnReturn/dirtyKey + listDirty 返回刷新 + onShow 首触跳过** |
| `composables/usePullRefresh.js` | `ok !== false` 才推进 lastRefreshAt（与 useList boolean 成对） |
| `services/storage.js` | 会话加 `expires_at` 绝对过期时刻 + 过期感知 `isLogin`（提前 60s）；后端不下发 expires_in 则 expires_at=0，行为与现状一致 |
| `services/http/request.js` | 请求前登录预检 `getToken()` → `isLogin()`（省一次注定 40005 的往返） |
| `config/app.js` | SESSION_FIELDS 白名单加 `expires_at` |
| `services/platform.js` | 补 `isIOS` / `lockLandscape` / `unlockOrientation` / SCAN_MODE 扫码档位 / `openCameraSetting`；openDocument 签名不动 |

### 批次 2 · 组件移植（12 新增 + 5 回灌 + 1 合并）
- 底座先行：`composables/useSwipeTabs.js`（C 零依赖手势判定）、`utils/text.js` **追加**
  `avatarText`（禁止整文件覆盖，本仓有 splitParagraphs/maskMobile）、`config/app.js`
  加 `BRAND_LOGO_IMAGE = ''`。
- 新增 12：count-badge（最先，seg-tabs/list-row 前置）、broom、footnote、progress-bar、
  entity-card、avatar、bottom-sheet、image-strip、action-tiles、attachment-list、
  filter-editor（**必须先回灌 field-editor 的 fill prop**）、swipe-tabs。
- 回灌 5：field-editor（+fill/scrollable/confirmDisabled）、field-upload（+media/album-file、
  视频 thumb、`...res` 保留 object_key）、list-row（+count、@click.stop）、
  navbar（+manualBack/back、right/title-extra 插槽、图片 Logo 回退字标）、
  seg-tabs（+underline/pill/icon/scroll variant、count 角标、icon）。
- 合并 1：hud-page 取 C 的 swipe/manualBack/back 事件，保留本仓 tabItems 透传、
  enable-flex、FAB 让位值（34/192/168rpx，**不抄 C 的 2-tab 无 FAB 值**）。

### 批次 3 · 登记与演示同步
- `pages-sub/showcase/index.vue`：搬 C 移植批演示段（约 370 行），分类加「移植」项；
  C 引用的 `/static/tabbar/home.png` 本仓不存在，换本仓已有资源。
- `project-meta/ui-kit.md`：+12 登记、例外段、依赖表；**组件计数 = 50 kit + 3 遗留 = 53**
  （不能照抄 C 的 50）；保留本仓 pages-sub 路径口径与遗留三件行。
- `skills/rule-ui-components`：easycom 清单/分类/props 表同步，tabbar/list-state 行按本仓口径手工合并。

### 批次 4 · .claude 体系重构（照 C 模式）
- `CLAUDE.md` 瘦身 ≤12KB：开篇路由表骨架；§3.2-3.5 细节下沉对应 rule-skill +
  新建 `project-meta/architecture.md`；§7 下沉 rule-coding-basics；触发表一行指 skills-index.md；
  agents/workflows 章节删除。**B 端红线全量下沉不丢失**（落位见下节）。
- 删除 `agents/`（留重写后的 reviewer.md）与 `workflows/`；新建 `project-meta/review-process.md`
  （含 .last-sync 基线回退坑条款）；reviewer.md 增加可 grep 证伪清单（含 pageAccess 绕过、
  DEMO_MODE 生产误开）。
- check 体系：移植 C 的 check-docs / check-components / check-api / check-refs / check-http
  小脚本（showcase 路径按本仓 `pages-sub/` 改写），本仓 check_system 的 B 端特有项
  （access↔pages.json 一致性、脏标记等）拆出保留进 check 链；`npm run check` 五连 +
  check-env prebuild；check_system/sync_claude_md 退役。
- `QUICK_START.md` 重写 ≤4KB 命令速查；`projects.md` 扩成契约真源指针版（后端仓 versions 切片、
  构建命令矩阵、HANDOFF 位置）。
- 分发干净起点：会话 marker（.code-window/.review-window）不入 git（gitignore），
  由 review-dispatch 运行时重建。
- project-dev 补「纯样式/文案小版本免建档」例外条款；overrides 改「SYNC 保留」内联注释。
- 红线 13 新口径 + agents/workflows 退役 + 验证口径写入新 CLAUDE.md（维护契约同轮完成）。

### 批次 5 · mock 共存引入
- `config/mock.js`：`VITE_USE_MOCK` 环境变量驱动 + development 白名单（生产误开启动即抛，
  照 DEMO_MODE 护栏模式）；闸口收口一处。
- `src/mock/index.js` 门面换源 + `src/mock/demo.js`（内存 CRUD + 200ms 假延迟，只模拟成功信封）；
  demo 页从 `@/mock` import；session 不动（DEMO_MODE 已管会话）。
- 文档写明：错误码/守卫联调必须切回真实接口；check-env 加 USE_MOCK 生产闸口。

## B 端特有内容在瘦身后 CLAUDE.md 模式下的落位（红线不丢）

| 内容 | 落位 |
|---|---|
| RBAC 5800x 码族、「只登记 50008/58004 两枚守卫」判据 | rule-session-guards 守卫登记节 + 硬性禁令；CLAUDE.md 留一行指针 |
| access.js/pageAccess 两道门、pages.json 对齐 | rule-add-page 第 1 步 + rule-layering 目录表 + **机器闸门**（check 链保留一致性检查） |
| DEMO_MODE 白名单护栏 / USE_MOCK 闸口 | CLAUDE.md 精简开关表（3-4 行）+ rule-session-guards 细节 + check-env prebuild fail-closed |
| PERM_DEMO_* / HOME_ENTRIES / permission 显隐 | rule-api-registry + rule-add-page + modules/demo/business-logic.md |
| 「默认不跑 build:*/install」 | 新 CLAUDE.md 红线（verify 放行为本轮用户拍板） |

## 矛盾与缺口（已识别，执行时处置）

- C 的 mock 只模拟成功信封，错误码/守卫路径不模拟 → 文档显式声明，联调切回真实接口。
- check_system 退役前必须先拆出 B 端特有检查项，否则闸门倒退 → 批次 4 顺序保证。
- useList 内核替换是本次最高风险点 → demo 列表页（page-a）+ 返回刷新场景列入回归清单。
- 本仓 `app-list-state` 领先 C 仓（emptyRetryText 空串守卫 + `.state__more` flex 修复），
  **禁止从 C 同步该组件**。

## 安全审查（rule-security 已过，2026-12-25）

- sign.js 加 `!isProd` 是护栏**增强**（VITE_DEVELOP_BYPASS 误配不再进生产包）。
- expires_at 必须进 SESSION_FIELDS 白名单；读写仍走 storage.js 唯一入口。
- mock 文件不含任何密钥/真实 token；USE_MOCK 生产 fail-closed。
- 请求链/会话改动命中「必须经安全审查」触发条件 → 收尾评审窗口须覆盖
  （security 口径并入 reviewer 证伪清单）。

## 排除掉的方案（避免重复讨论）

- ❌ skill 改名照 C（rule-request-chain→rule-api-request 等）：引用漂移成本大，收益低。
- ❌ theme/scaffold 从 C 同步：两套视觉体系有意分化，A scaffold 头注释明令禁止。
- ❌ `packages/` 目录结构照搬：与 `pages-sub/` 仅命名差异，无机制收益。
- ❌ C 的 session.js（按 user_id 登录 demo stub）/ guards.js（40101）/ dict.js / store/demo.js：
  C 端业务契约，与本仓 B 端契约互不回灌。
- ❌ USE_MOCK 替代 DEMO_MODE：覆盖面互补（会话/权限快照 vs 数据域 CRUD），共存。
- ❌ C 的 tabbar 硬编码 2-tab / hud-page 无 FAB 让位值：本仓 items 驱动 + FAB 是功能超集。

## 回归范围（每批 verify 之外的人工/逻辑验证点）

- demo/page-a 列表：改筛选后旧响应不闪现（latest-wins）、下拉失败不推进「最后更新」、
  跳页返回标脏刷新、未标脏返回不刷新。
- 登录链路：无 expires_in 时行为与现状一致；40005 单飞重登重放一次。
- route.back 空栈兜底（H5 直开二级页刷新后返回）。
- showcase 全组件交互（尤其新 12 件 + seg-tabs 各 variant + swipe-tabs 手势）。
- `npm run check` 全链 + `check:release` 拦截项仍正确。