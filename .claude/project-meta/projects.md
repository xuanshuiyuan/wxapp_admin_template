# 项目登记（子项目 / 关联仓 / 契约真相源）

> 2026-12-25 v1.1.0 照 C 仓 projects.md 机制扩写：把「仓库关系与真相源辨析」从会话记忆里固化。
> `init.sh` 改名后，把「关联后端仓」一行换成新项目实际的后端仓。

## 本仓

| 项 | 值 |
|---|---|
| 定位 | uni-app（Vue3 + Vite CLI）**B 端管理**小程序 / H5 / App 模板 |
| 技术栈信号 | `src/pages.json` + `src/manifest.json` + `package.json`（uni-app 判定依据） |
| 业务代码根 | `src/`（`@/` = `src/`）；根目录只放构建配置；分包在 `src/pages-sub/` |
| CodeGraph | 本机如有 `.codegraph/` 则可用（不进 git）；排除 `src/uni_modules/`（三方源码） |

## 关联后端仓

| 项 | 值 |
|---|---|
| 模板后端 | `go_project_template`（Go + Iris + GORM + Redis；demo 模块 = 连通性自测参考） |
| 契约真相源 | 后端仓 `.claude/project-meta/versions/vN/api-*.md`（**版本切片是真相**）+ `internal/route/verification.go` + `internal/conf/err_code.go` |
| 过期副本辨析 | 后端仓 `docs/` 下的汇总接口文档可能是过期副本，冲突时以 versions 切片为准 |
| 本仓留档 | 契约有更新时逐字节副本留档到本仓 `versions/vN/api-*.md`；活文档在 `modules/<模块>/` |
| 跨仓协作 | 多仓并行开发时 HANDOFF 单据在**后端仓** `versions/vN/HANDOFF.md`；本仓用全局 review-dispatch 接收派发 |
| 账号体系 | 后端 admin 分组中间件（签名 + token + 逐路径权限）已就绪；**登录/绑定/管理员/角色需新项目自建**（README 第 5 节）；RBAC 码沿用 `58001–58006`（2026-11-26 定版） |
| source / 密钥 | B 端小程序 `1001`、网页 B 端 `0101`、C 端 `1010`；换 source 必须同时换 `.env.*.local` 的 `VITE_API_KEY`（按 source 向后端线下领取） |

## 构建命令矩阵（两轴正交：产物目录 × 环境）

| 命令 | 产物目录 | 环境 |
|---|---|---|
| `dev:mp-weixin` / `dev:h5` | `dist/dev/<平台>` | development（watch） |
| `verify:mp-weixin` / `verify:h5` | `dist/build/<平台>` | development |
| `build:mp-weixin` / `build:h5` | `dist/build/<平台>` | production（前置 check_env） |
| `dev:prod:mp-weixin` / `dev:prod:h5` | `dist/dev/<平台>` | production（watch） |

- `verify:*` 与 `build:*` 共用 `dist/build`，后跑覆盖前跑；发布前最后一步必须是 `build:*`。
- 编译验不了的：模板笔误、真机滚动/安全区、签名正确性——真机回归兜底（README「上线前必须处理」）。