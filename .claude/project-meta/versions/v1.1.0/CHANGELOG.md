# v1.1.0 CHANGELOG —— 参考 wxapp_c_template 回灌架构/skill 优化与组件移植

- 变更类型：优化 + 新组件/新机制（MINOR）
- 日期：2026-12-25
- 涉及模块：基础设施（services/composables/utils/config/components）+ `demo`（mock 数据域 + showcase）+ `.claude` 工程系统
- 风险等级：中（useList 内核替换、请求链预检改动）；回滚方式：按批独立 commit 逐批 revert
- 需求与决策：见 `requirement.md`（用户拍板：agents/workflows 退役 / 每批双端 verify / mock 共存 / v1.1.0）

## 一、代码变更表

### 批次 1 · 基础层修复与演进（commit 3122d6b）

| 文件 | 动作 | 原因 |
|---|---|---|
| `src/services/route.js` | **bug 修复**：`back()` 空栈兜底 `uni.relaunch`（不存在的 API）→ `uni.reLaunch({url})`；新增 `backTo(path)` | 运行时报错；「重选对象」通用能力 |
| `src/services/http/sign.js` | header 值字符串化；develop 旁路加 `&& !isProd` | 个别端数字 header 不一致；`.env.local` 误配不带进生产包 |
| `src/utils/oss.js` | ossHost 未配置返回空串 + warn | 防相对路径被按当前路由解析成 404 |
| `src/composables/useList.js` | latest-wins requestSeq 内核 + boolean 返回 + hasItems/pageHooks；保留 listDirty 返回刷新 | 改筛选后旧响应一律丢弃，不闪现旧条件数据 |
| `src/composables/usePullRefresh.js` | `ok !== false` 才推进 lastRefreshAt | 失败那次不假装「刚更新过」 |
| `src/services/storage.js` | `expires_at` 写入 + 过期感知 `isLogin`（提前 60s）+ `getExpiresAt` | 省一次注定 40005 的往返；无 expires_in 行为不变 |
| `src/services/http/request.js` | 预检 `getToken()` → `isLogin()` | 与 storage 过期感知成对 |
| `src/config/app.js` | SESSION_FIELDS 加 `expires_at`；加 `BRAND_LOGO_IMAGE`（批次2底座） | 白名单约束 |
| `src/services/platform.js` | 补 `isIOS` / `lockLandscape` / `unlockOrientation` / `SCAN_MODE`/`canScan`/`canInlineScan` / `openCameraSetting` | 能力补齐；openDocument 签名保留本仓口径 |

### 批次 2 · 组件移植（commit 3477b6d）

| 项 | 内容 |
|---|---|
| 新增 12 | action-tiles / attachment-list / avatar / bottom-sheet / broom / count-badge / entity-card / filter-editor / footnote / image-strip / progress-bar / swipe-tabs |
| 回灌 5 | field-editor(+fill/scrollable/confirmDisabled)、field-upload(+media/album-file/视频thumb/保留object_key)、list-row(+count/@click.stop)、seg-tabs(+4 variant/角标/icon)、navbar(+manualBack/right/title-extra/图片Logo；返回键宽保留本仓 token) |
| 合并 1 | hud-page：取 swipe/manualBack/back；保留 tabItems/enable-flex/FAB 让位值 |
| 保留 4 | form-row / list-state（本仓领先）/ refresher / tabbar |
| 底座 | `composables/useSwipeTabs.js`、`utils/text.js` 追加 avatarText、`config/app.js` BRAND_LOGO_IMAGE |
| 不动 | theme.scss / scaffold.scss / base.scss 零同步（两套视觉体系） |

### 批次 3 · 登记与演示（commit a6e52e5）

| 文件 | 动作 |
|---|---|
| `src/pages-sub/showcase/index.vue` | +「移植」分类、12 组件演示段、3 新浮层、seg-tabs 四 variant + swipe-tabs；演示图换本仓 loading.png；+遗留三件说明（check:components 闭环） |
| `.claude/project-meta/ui-kit.md` | 计数 53；12 新增登记 + 演进/合并/刻意不同步清单 + 依赖表/例外/迁移依赖 |
| `.claude/skills/rule-ui-components/SKILL.md` | easycom/场景表/分类/props 表 +12 行、演进 6 行 |
| seg-tabs / navbar 注释 | 薄荷绿措辞 → 主色深档（视觉随 token 自动跟色） |

### 批次 4 · .claude 体系重构 + 批次 5 · mock 引入（本次 commit，二者文档互引不可拆分提交）

| 文件 | 动作 | 原因 |
|---|---|---|
| `.claude/CLAUDE.md` | 453 行/27.8KB → 约 175 行/12.0KB：路由表开篇骨架；细节下沉 architecture.md 与 rule-skill；agents/workflows 章节删除；验证口径改「每批双端 verify + check」 | 常驻上下文预算（check:docs ≤12KB 机器守卫） |
| `.claude/QUICK_START.md` | 重写为 ≤4KB 命令速查 | 同上（≤4KB） |
| `.claude/project-meta/architecture.md` | **新建**：机制现况（分层/请求链/登录态9条/守卫/演示与mock/样式/列表内核） | CLAUDE.md §3 下沉落位 |
| `.claude/project-meta/review-process.md` | **新建**：评审流程唯一真源（含 .last-sync 基线回退坑、验证口径、三问交互） | 自 project-dev §12.5 抽出 |
| `.claude/agents/reviewer.md` | 重写为轻量角色口径 + 可 grep 证伪清单（含 B 端特有：pageAccess 绕过/DEMO_MODE 误开/storage 绕过/authRetry） | 评审窗口派发引用 |
| `.claude/agents/`（其余 9 个）+ `.claude/workflows/`（4 条） | **删除**（用户拍板退役） | 流程由 project-dev + review-process 承担，质量靠机器闸门 |
| `scripts/check-{refs,api,http,docs,components}.mjs` | **新建**（C 五连适配：showcase 路径 pages-sub；check-http 保留 api 层 JSON+rawResponse 例外；check-refs 排除历史出处/骨架占位/裸分层词） | 本仓缺的三类闸门补齐 |
| `scripts/check-{symbols,access,list}.mjs` | **新建**（自 check_system 第 6/7/8 项拆出，判据与白名单原样保留；app-thing 骨架占位入白名单） | B 端特有闸门不随 check_system 退役丢失 |
| `.claude/scripts/check_system.mjs` / `sync_claude_md.mjs` | **删除** | 能力已全量拆入小脚本；agents/workflows 校验随体系退役 |
| `package.json` | +check:* 九连 `npm run check`；check:env 独立入口 | 机器闸门接线 |
| `src/api/demo.js` | 方法升级 (params\|data, options) 两参透传；login 补 authRetry:false | check:api 闸门；useList 的 options 此前被丢弃 |
| `src/config/mock.js` + `src/mock/{index,demo}.js` | **新建**：USE_MOCK 门面换源（护栏用本仓口径：VITE_USE_MOCK 环境变量 + development 白名单启动即抛 + isProd 双护栏） | 无后端演示业务 CRUD；与 DEMO_MODE 互补 |
| `src/pages/demo/list.vue` | demoApi 改从 `@/mock` import | 门面接线（USE_MOCK=false 行为不变） |
| `.env.development` / `.env.production` | +VITE_USE_MOCK=false | 默认关闭 |
| `.claude/scripts/check_env.mjs` | +VITE_USE_MOCK 生产拦截 | 构建前 fail-closed |
| `.claude/skills/rule-session-guards/SKILL.md` | +演示模式/生产护栏、冷启动 booted/onLaunch、expires_at 三节 | CLAUDE.md 下沉缺口补齐 |
| `.claude/skills/rule-request-chain/SKILL.md` | **修正真漂移**：数组序列化旧口径（key=v1&key=v2）→ 逗号串定版；+isLogin 预检/双护栏 | skill 落后代码 11-26 定版 |
| `.claude/skills/rule-layering/SKILL.md` | +mock 层落位（决策树 + 目录表） | 新层登记 |
| `.claude/skills/rule-add-page/SKILL.md` | useList v1.1.0 内核注记；验证口径更新；check_system 引用改 npm run check | 同步 |
| `.claude/skills/project-dev/SKILL.md` | 步骤 9 每批必跑口径；步骤 10 免建档例外；§12.5 精简指向 review-process.md；SYNC 定制注释补 v1.1.0 段 | 流程真源移交 |
| `.claude/project-meta/skills-index.md` | 声明触发查表唯一真源 + 显式调用提醒 + 硬性禁令唯一权威 | 防双写漂移 |
| `.claude/project-meta/projects.md` | 扩成契约真源指针版（versions 切片/过期副本辨析/构建矩阵/HANDOFF 位置） | C 机制回灌 |
| `.gitignore` | +.code-window/.review-window | 会话 marker 不随模板分发 |
| `README.md` | 系统表 agents 行更新；去演示化清单补 mock 项 | 同步 |
| `modules/demo/{module,business-logic}.md` | +mock 文件地图；+mock-data-domain 区块（v1.1.0）；demo-mode 措辞修正 | 业务口径活文档 |
| checks/prompts/docs/tools/templates 内引用 | check_system/sync_claude_md/workflows/§编号 引用全部改指新真源 | 防幽灵引用 |

## 二、验证（每批执行，2026-12-25 用户定版口径）

| 项 | 批次 1 | 批次 2 | 批次 3 | 批次 4+5 |
|---|---|---|---|---|
| `npm run verify:mp-weixin` | ✅ | ✅ | ✅ | ✅ |
| `npm run verify:h5` | ✅ | ✅ | ✅ | ✅ |
| 静态自检 | check_system ✅ | check_system ✅ | check_system ✅ | **npm run check 九连 ✅**（refs/api/http/docs/components/symbols/access/list/templates） |
| `check_env` | — | — | — | ✅（含 USE_MOCK 拦截） |

- 批次 2 时新组件尚未被引用，批次 3 起全部经 showcase 参与双端编译（产物已确认含新组件）。
- USE_MOCK 生产启动即抛未单独 runtime 验证（与 DEMO_MODE 同款白名单护栏，后者 v1.0.0 已实测）；
  真机 / 微信开发者工具 / 联调：未执行（本机无开发者工具）。
- 手工回归清单（待真机/工具验证）：demo/page-a 改筛选不闪旧数据、下拉失败不推进「最后更新」、
  返回标脏刷新、route.back 空栈兜底、showcase 新 12 件交互、seg-tabs 各 variant、swipe-tabs 手势。

## 三、评审

待用户决定（review-process.md 口径：评审须新开独立窗口）。

## 四、遗留与说明

- `project-dev-overrides.md` 保留（SKILL.md 正文仍引用其 ③④⑤⑦ 编号；SYNC 定制已另加内联注释）。
- `.claude/memory/`（架构成因/已知问题）保留——8 个 skill 的「来源」节引用它；
  `project-meta/architecture.md` 管机制现况，二者分工不同。
- checks/ prompts/ context/ templates/ 保留（引用已更新）；未照 C 仓一并删除（超出本轮拍板范围）。
- app-modal/app-toast 注释里的「R1 薄荷白」为 12-01 迁移遗留措辞，非本批引入，未动。