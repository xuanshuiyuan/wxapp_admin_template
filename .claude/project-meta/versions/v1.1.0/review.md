# v1.1.0 评审报告（review.md）

- 评审窗口：独立新开会话（非代码窗口），只读 + 只出报告。
- 日期：2026-12-25。
- 角色口径：`.claude/agents/reviewer.md`；流程：`.claude/project-meta/review-process.md`。
- 调用 rule-skill：rule-request-chain / rule-session-guards / rule-layering / rule-ui-components /
  rule-style-tokens / rule-security / rule-add-page（7 枚，开工前显式加载）。

## 一、范围与基线

- 派发指令给的基线 `7b7b6ad` **在本仓不存在**（`git cat-file -t` 报 Not a valid object name）。
  按指令列举的提交意图（12-01 两笔迁移 + v1.1.0 五笔 + 清档两笔），实际基线取
  **`b3b867d`**（`5be86f2` 的父提交，`git rev-parse 5be86f2^` 确认）。
- 评审范围：`b3b867d..cfb9a20`（HEAD），工作区 clean，无未提交 diff。
  - 应审漂移：`5be86f2`（app-* 组件库迁移）/ `0d0f75c`（list-state more-idle + 演示交互）。
  - v1.1.0：`3122d6b`（批次1）/ `3477b6d`（批次2）/ `a6e52e5`（批次3）/ `297d101`（批次4+5）/ `d60119a`（meta）。
  - 清档：`749b5e2` / `cfb9a20`。
- `.last-sync` 现值 `749b5e2`（清档时提前推进）；按 review-process.md「基线回退坑」条款，
  本轮按上一版基线评审，通过收口时再由代码窗口写入最终 HEAD。
- 版本档案已随清档删除，从 git 历史读：`git show d60119a:.claude/project-meta/versions/v1.1.0/{requirement,CHANGELOG}.md`。
  本目录按「免建档条款」重建，只放 review.md，不补 requirement/CHANGELOG。

## 二、机器闸门（本轮实际执行）

| 项 | 结果 |
|---|---|
| `npm run check`（refs/api/http/docs/components/symbols/access/list/templates 九连） | ✅ 全通过 |
| `npm run verify:mp-weixin` | ✅ Build complete（exit 0） |
| `npm run verify:h5` | ✅ Build complete（exit 0） |
| `build:*`（production）/ 装依赖 | 未执行（需用户本轮明确要求，不在评审范围） |
| 真机 / 微信开发者工具 / 联调 | 未执行（本机无开发者工具；CHANGELOG 已如实标注） |

check 输出关键计数：组件登记闭环 53 个 app-*；路由一致性 access.js 8 页 ⟷ pages.json 8 页；
脏标记扫描 2 个列表文件、白名单 0；文档预算 CLAUDE.md ≤12KB / QUICK_START ≤4KB 通过。

### 可 grep 证伪清单（reviewer.md，本轮逐条跑）

| 禁令 | 结果 |
|---|---|
| 页面 `#ifdef` | ✅ 无 |
| 手写 `env(safe-area` | ✅ 仅注释（app-footer-bar 说明文字） |
| 页面裸色值 | ✅ 无 |
| 数组 `key[]=` | ✅ 仅注释 |
| 绕过 storage | ✅ 仅 uni_modules 第三方 |
| 登录/绑定 `authRetry:false` | ✅ session.js:56/230 + api/demo.js:33 |
| `guard:false` 滥用 | ✅ 仅 guards.js 注释，无实际豁免点 |
| 裸 `uni.request/uploadFile` | ✅ 仅注释 + uni_modules |
| token/mobile 日志 | ✅ 无敏感打印（useKeyboardOffset/platform 的 warn 不含敏感字段） |
| 分包互引 | ✅ 无 |
| 密钥进 src | ✅ 仅 sign.js/env.js 合法消费 `apiKey`，无硬编码值 |
| `v-html` | ✅ 无 |
| 两条副作用 import | ✅ main.js:5/7 在 |
| UI Kit 零依赖 | ✅ 新 12 件无 api/services/store/config import；例外件（slider/swipe-tabs/avatar/navbar/hud-page）均按登记 |
| 组件 `<style scoped>` | ✅ 有 style 块的全部 scoped（filter-editor/form-picker/icon 无 style 块） |
| 组件根类名撞 ColorUI | ✅ 抽查无撞名 |

## 三、安全审查（rule-security 口径，必做）

触及请求链/登录态/守卫/密钥/用户数据，逐项核对：

- `sign.js` develop 旁路加 `&& !isProd`：护栏**增强**，`.env.local` 误配不带进生产包 ✅。
- header 值字符串化：不影响签名值（md5 用原始 timestamp，与 String(timestamp) 同值）✅。
- `expires_at` 进 `SESSION_FIELDS` 白名单 ✅；读写仍走 storage.js 唯一入口 ✅；
  `clearSession()` 遍历 SESSION_FIELDS 删除（含 expires_at）✅；不参与签名 ✅。
- `request.js` 预检 `getToken()`→`isLogin()`：过期感知减少注定 40005 的往返，失败不拦公开接口 ✅。
- `src/mock/` 不含任何密钥/真实 token ✅；USE_MOCK 生产 fail-closed（启动即抛 + check_env 构建前拦截）✅。
- 登录/绑定 `authRetry:false` 齐全 ✅；`guard:false` 无滥用 ✅；存储前缀未改 ✅。
- 无 token/完整手机号渲染或日志 ✅；无 `v-html` ✅；无用户输入拼接口路径 ✅。

**安全结论：通过。** 唯一安全相邻项是 showcase 登录门未接线（见 P1-1），属体验层、无业务数据，
非安全阻断（rule-session-guards：权限门是体验层不是安全层，真防线在服务端）。

## 四、架构判断：**可接受**

- 分层与依赖方向遵守：mock 门面换源（page → mock → api）不污染请求链；注册模式打破循环
  （session→http authHandler、guards→http/guard）保留；main.js 两条副作用 import 在。
- UI Kit 零依赖契约成立（新 12 件仅依赖 vue + 彼此 + 登记例外）；App Shell 依赖 services/store/composables 合规。
- B 端领先/特有件保留核实：
  - `app-list-state`：emptyRetryText 空串守卫（:51）+ `.state__more{flex:none!important}`（:175）均在，
    more-idle 来自 12-01 kit 源（dxj_trivolt），v1.1.0 批次2 **未从 C 同步**该件 ✅。
  - `app-form-row`：wrapValue/wrap 两代 prop 取并集（:83），旧页不改 ✅。
  - `app-hud-page`：FAB 让位值 34/168/192rpx 保留（:336/383/384），未抄 C 的 2-tab 无 FAB 值；
    tabItems 透传、enable-flex、pull 对象 unref 归一（pullState→state / lastRefreshAt→lastAt）正确 ✅。
  - `app-navbar`：返回键宽用 `$size-icon-button`（:141），未采纳 C 硬编码 56rpx ✅。
  - `app-refresher`：top prop（默认 null→customBarHeight）+ aurora 档保留 ✅。
- theme.scss 改动归属 5be86f2（迁移批），**纯新增 token、无既有值修改**；v1.1.0 批次零同步 theme/scaffold ✅。
  token 计数实测 149 / theme.js 47 键，与 rule-style-tokens 声明一致 ✅。
- useList latest-wins 内核：requestSeq 覆盖在飞、旧响应/旧错误丢弃、只有最新请求收 loading；
  refresh 在飞不置 refreshing（避免回不去）；usePullRefresh `ok!==false` 推进时刻——逻辑自洽 ✅。
- .claude 体系重构：B 端红线全量下沉 rule-skill + 机器闸门（access/list/symbols 判据与白名单原样拆出）；
  **唯一闸门倒退见 P1-3（STALE_VALUES 黑名单未迁移）**。

## 五、发现（分级 P0/P1/P2 × 代码级/需用户定）

### P0（阻断）：无

### P1（建议，重要）

**P1-1 · showcase 登录门声明了却未接线** `代码级`
- 位置：`src/pages-sub/showcase/index.vue`（script 仅 import onBackPress/onShareAppMessage，无 onLoad/onShow、
  无 usePageGuard/requireAdminLogin）；`src/config/access.js:201` 声明 `[PAGE_SHOWCASE]: { login: true }`。
- 问题：access.js 声明 login:true（登录门 onShow 应执行），但页面没有任何门接线 → 登录门形同虚设。
  rule-add-page「新页面必须接 usePageGuard」；reviewer 证伪清单「新页漏权限门」命中。
- 触发场景：未登录态直接以路径 `/pages-sub/showcase/index` 进页（H5 直链 / 手改 URL），页面照常渲染。
  因是纯组件演示、全本地假数据、无接口调用，**无业务数据泄漏**，故定 P1 非 P0。
- 最小修法（二选一）：① 页面 setup 加 `usePageGuard({ path: PAGE_SHOWCASE })`（无需 onReady）兑现 login:true；
  或 ② 若定位为无门工具页（同 field-editor/region-picker），把 access.js 改 `login: false` 并注释理由，
  同时首页入口的 PERM_DEMO_MANAGE 显隐仍保留。建议 ①（与配置声明一致）。

**P1-2 · rule-request-chain 响应表「缺 code 视为成功」与代码/CLAUDE.md 矛盾** `代码级`
- 位置：`.claude/skills/rule-request-chain/SKILL.md:90`「无 `code` 字段 → **视为成功**」；
  真源 `src/services/http/request.js:154-157`（缺 code/非数字 → 抛「响应格式异常（缺少 code）」）；
  `.claude/CLAUDE.md:93`（缺 code 按响应格式异常抛错）。
- 问题：该 skill 是请求链 MUST/MUST NOT 的「唯一权威」，响应表却与代码相反。本轮批次4 已修该 skill
  的数组序列化漂移，却遗漏这一行（属本轮 skill 同步遗漏；漂移本身源自 11-26 响应强校验）。
- 触发场景：后续接第三方接口的人照 skill 表以为「缺 code 自动成功」，实际请求层抛 unknown 错误；
  正确机制是 api 层显式 `rawResponse:true`（skill 用法节已写对，唯响应表错）。
- 最小修法：把 :90 行改为「无 `code` 字段 / 非数字 → 抛『响应格式异常（缺少 code）』；
  第三方裸响应走 api 层 `request({ rawResponse:true })`」；可顺带补 204→成功一行（request.js:144）。

**P1-3 · STALE_VALUES 陈旧值黑名单随 check_system 退役丢失（闸门倒退）** `代码级`
- 位置：旧 `.claude/scripts/check_system.mjs:744-753`（STALE_VALUES：localhost:15200 / rule-style-css /
  modules/login / memory/api_conventions.md / memory/business_rules.md / BUG-002..007 / K-01/02/03/07 /
  PAGE_LEDGER_*，带「旧名|已删|不存在|历史|迁移」行豁免）；新 `scripts/check-refs.mjs` 只查路径/组件/theme 键存在性，
  **无黑名单**；check-symbols/check_templates 亦无（grep 确认）。
- 问题：requirement 批次4 明确「check_system 退役前必须先拆出 B 端特有检查项，否则闸门倒退」，
  CHANGELOG 称「能力已全量拆入小脚本」。黑名单是 v1.0.0 r2 评审为本仓加的文档自洽闸门，未迁移 → 与声明不符。
- 触发场景：今后文档重新写进旧端口 15200 / 已删模块路径 / 悬空 BUG/K 编号时，九连闸门不再拦截
  （当前文档实测干净，仅 rule-style-tokens:282 的「旧名 rule-style-css」属豁免性历史提及，故为潜在倒退）。
- 最小修法：把 STALE_VALUES 扫描并入 check-refs.mjs（沿用旧版行级历史豁免，或复用 check-symbols 的分句豁免），
  排除 versions/ 与 changelog/bug_history；或新增 check-stale.mjs 接进 check 链。
- 附带（P2 级）：旧 item 1「空文件检查」也未迁移；但清档新增 `versions/.gitkeep` 本就是空文件，
  旧规则与之冲突，退役合理，仅建议在文档注明「空文件禁令不适用于 .gitkeep」。

### P2（建议，次要）

**P2-1 · route.backTo 的 redirect 分支静默丢 query** `代码级`
- 位置：`src/services/route.js:103-118`。`target = normalize(path).split('?')[0]` 用于栈内比对（正确），
  但兜底 `uni.redirectTo({ url: target })` 也用了剥掉 query 的 target。
- 触发场景：`route.backTo('/pages/x/list?type=2')` 且栈内无该页 → redirect 打开 `/pages/x/list`（type 丢失）。
  当前全仓无 backTo 消费者（grep 确认），属新公开 API 的潜在陷阱；与 C 仓同款（忠实移植）。
- 最小修法：redirect 用完整 `normalize(path)`（带 query）：`return uni.redirectTo({ url: normalize(path), ...options })`。

**P2-2 · showcase 用 withLoading 却无 onUnload resetLoading 兜底** `代码级`
- 位置：`src/pages-sub/showcase/index.vue:1197`（`withLoading(...)`）；全页无 `onUnload(()=>resetLoading())`。
- 问题：rule-request-chain loading 口径②「凡本页调用过 showLoading/withLoading，就在 onUnload 挂一次
  resetLoading()——不是可选」。现役 bind 页有此兜底，showcase 漏。
- 触发场景：withLoading 的 action 若永不 settle（真实网络挂起）时用户返回，loadingCount 漏减 →
  后续页面卡转圈。本页演示用 setTimeout 必 settle，现实风险低，故 P2。
- 最小修法：showcase 加 `onUnload(() => resetLoading())`（import resetLoading）。

**P2-3 · rule-add-page「现状核对」措辞陈旧** `代码级`
- 位置：`.claude/skills/rule-add-page/SKILL.md:351`「分包（⚠️ 本工程尚未启用）」、
  `:365`「pages/ 只有 2 页、无 packages/」、`:391`「只有 5 个页面、useList 尚无现役消费者（api/ 是空骨架）」、
  `:26/:439`「当前 7 页」。
- 问题：实际 pages-sub 分包已启用（showcase+region-picker）、注册 8 页、demo/list.vue 经 mock 消费 useList、
  api/demo.js 非空。本轮批次4 同步了该 skill 的内核注记/验证口径，却留下这些错误现状断言。
- 触发场景：后续加页者读「分包尚未启用」而不守分包规则、或读「useList 无现役消费者」而 distrust 骨架。
  prose 事实漂移不被 check-symbols/check-refs 捕获。
- 最小修法：现状节更新为「8 页；pages-sub 分包已启用（showcase/region-picker）；demo/list 经 @/mock 消费 useList」。

**P2-4 · USE_MOCK/DEMO_MODE 白名单 fallback 使「漏写即抛」声明落空** `代码级`
- 位置：`src/config/mock.js:19` 与 `src/config/app.js:82`：`APP_ENV = import.meta.env.VITE_APP_ENV || 'development'`。
- 问题：注释声称「生产/自定义 --mode 误开启动即抛」「其余任何环境（production/staging/漏写）抛错」，
  但 VITE_APP_ENV **漏写**时 fallback 成 development → 白名单不抛。对所有正规构建路径无影响
  （build:* 强制 production，.env.production 设 VITE_APP_ENV=production；verify:* 是 development），
  仅自定义 --mode 且漏写 VITE_APP_ENV 时护栏失效。与既有 DEMO_MODE 同款（用户已拍板本仓口径），现实风险低。
- 最小修法（可选硬化）：守卫专用变量去掉 fallback（`const APP_ENV = import.meta.env.VITE_APP_ENV || ''`），
  漏写 → 非 development → fail-closed 抛错；env.js 的 ENV fallback 不动（不影响 host 解析）。

**P2-5 · platform.unlockOrientation 实为「锁竖屏」而非解锁** `代码级`
- 位置：`src/services/platform.js`（unlockOrientation 内 `plus.screen.lockOrientation('portrait-primary')`）。
- 问题：名为 unlock，实际把方向锁死竖屏；真正解锁 API 是 `plus.screen.unlockOrientation()`。
  本模板纯竖屏、无旋转页，当前零影响；与 C 仓同款（忠实移植）。对接手后启用横屏的项目是陷阱
  （离开横屏页后 App 被永久锁竖屏）。
- 最小修法：若需真解锁改 `plus.screen.unlockOrientation()`；若刻意回竖屏则重命名/注释说明「回竖屏锁定」语义。

**P2-6 · check-http 未跳过注释行（旧版有，新版易误报）** `代码级`
- 位置：`scripts/check-http.mjs`（逐行正则，无注释行豁免）；旧 check_system.mjs:806 有 `if(/^\s*(\/\/|\*)/.test(line)) return`。
- 触发场景：今后注释里写「// 别直接 uni.request() 绕过」会被判违规（当前注释恰用中文括号/无 ASCII 括号而幸免）。
- 最小修法：check-http 逐行检查前跳过 `^\s*(//|\*|/\*)` 注释行，与旧版对齐。

**P2-7 · 组件注释残留旧 skill 名 / C 仓视觉措辞** `代码级`
- 位置：`src/components/app-modal/app-modal.vue:217` 与 `app-form-row/app-form-row.vue:105`
  （「rule-style-css 黑名单」——该 skill 已更名 rule-style-tokens）；
  `src/store/toast.js` 头注释「与『薄荷白 + 圆角』的界面不搭」（C 仓视觉措辞，本仓是流光玻璃极光紫）。
- 问题：纯注释漂移，不影响运行。CHANGELOG 已把 app-modal/app-toast 的「R1 薄荷白」列为 12-01 遗留措辞接受；
  store/toast.js 与上述两处 rule-style-css 属同类未清。
- 最小修法：rule-style-css → rule-style-tokens；store/toast.js 措辞改「与系统 toast 固定样式不搭，自绘跟主题 token」。

## 六、结论

- **无 P0（阻断）→ 评审通过。** 安全审查通过；架构可接受。
- P1 三条（showcase 登录门 / rule-request-chain 响应表 / STALE_VALUES 闸门倒退）建议本轮修复后复评；
  P2 七条为次要/潜在/注释级，可本轮一并处理或登记遗留。
- 全部条目标 `代码级`（无需用户定口径项）；已一次性 SendMessage 发回代码窗口「闪退后的会话恢复」。
- 真机/联调验证仍「未执行」，按 CHANGELOG 手工回归清单待真机验证（demo/page-a 改筛选不闪旧数据、
  下拉失败不推进时刻、返回标脏刷新、route.back 空栈兜底、showcase 新 12 件交互、seg-tabs 各 variant、swipe-tabs 手势）。