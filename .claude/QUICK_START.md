# QUICK_START — 命令速查（≤4KB，check:docs 守卫）

> 只放命令与入口；规则正文在 `skills/rule-*`，口径在 `project-meta/`，本文件不展开。

## 初始化（clone 后第一步）

```bash
bash init.sh        # 改名 / 显示名 / appid / 域名 / 占位替换
npm install         # Node >= 18
```

接真后端必做清单见工程根 `README.md`（密钥 / edition / 权限码 / 去演示化）。

## 开发 / 验证 / 发布

| 命令 | 用途 | 产物 |
|---|---|---|
| `npm run dev:mp-weixin` | watch 开发（真机只导这个） | `dist/dev/mp-weixin` |
| `npm run dev:h5` | H5 开发 | localhost:5173 |
| `npm run verify:mp-weixin && npm run verify:h5` | **每批改动必跑，双端** | `dist/build/<平台>` |
| `npm run build:mp-weixin` / `build:h5` | 发布（production），**发布前最后跑**；需用户确认 | 同上，后跑覆盖前跑 |
| `npm run dev:prod:*` | production 环境 watch（签不出合法请求，仅调样式） | `dist/dev/<平台>` |

## 静态检查（提交前）

```bash
npm run check   # refs + api + http + docs + components + symbols + access + list + templates
```

| 单项 | 查什么 |
|---|---|
| `check:refs` | 文档反引号引用的路径/组件/theme 键真实存在 |
| `check:api` | api 方法两参 (params\|data, options) 且透传；禁 postJSON；路径走 endpoints |
| `check:http` | 禁绕过 services/http 裸调 uni.request；JSON 只许 api 层显式 rawResponse |
| `check:docs` | CLAUDE.md ≤12KB / QUICK_START ≤4KB（超限先分流，不调上限） |
| `check:components` | app-* 组件登记 ui-kit.md + showcase 示例 |
| `check:symbols` | 文档提到的常量族/SCSS 变量/类名/函数在 src/ 真实存在 |
| `check:access` | config/access.js 的 PAGE_* ⟷ pages.json 注册一一对应 |
| `check:list` | 列表跳子页接脏标记；refreshOnReturn 必带 dirtyKey |
| `check:env` | build:* 前自动跑：DEMO_MODE / USE_MOCK / 联调旁路 fail-closed |
| `check:release` | 发布闸门（占位 / 密钥 / demo 页剥离），发布前手动跑 |

## 开发工作流入口

| 要做什么 | 入口 |
|---|---|
| 开发新功能 / 修 bug / 优化 | `project-dev` skill（简单改动直接改，见其 description） |
| 贴设计稿出预览 | `design-preview` skill |
| 派发代码/评审任务到新窗口 | 全局 `review-dispatch` skill（/review-dispatch code\|review） |
| 评审规程 | `.claude/project-meta/review-process.md` + `.claude/agents/reviewer.md` |
| 初始化/同步知识库、规则转 skill | 全局 `project-skill-manager` skill |
| 后端联调 | README「与后端模板联调」；后端仓 `go_project_template` |

## 常用口径速记

- 演示会话：`VITE_DEMO_MODE`（development 白名单，生产误开启动即抛）；
  demo 数据域离线：`VITE_USE_MOCK`（`config/mock.js` 单闸口，只模拟成功信封）
- 写接口一律 form POST；数组逗号串；响应 `{code,msg,data}`
- 真机包只来自 `dist/dev`；`VITE_API_KEY` 只在 `.env.*.local`（不进 git）