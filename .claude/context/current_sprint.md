# context/current_sprint.md — 当前迭代上下文

> **用途**：会话之间的**短期上下文**（当前在做什么、卡在哪、下一步）。
> 与 `.claude/memory/` 的区别：memory 是**长期知识**，本文件是**当下状态**（做完即清空）。
>
> **更新时机**：迭代开始 / 迭代结束 / 遇到阻塞。**至少每轮改动结束更新一次。**

最后更新：2026-12-25（v1.1.0）

---

## 当前迭代

| 项 | 值 |
|---|---|
| **迭代目标** | v1.1.0：参考 wxapp_c_template 回灌架构/skill 优化与组件移植（5 批全部完成） |
| **状态** | 代码与文档已提交（3122d6b / 3477b6d / a6e52e5 / 297d101）；每批双端 verify + check 通过；**评审待用户决定**；真机/联调未验证 |
| **涉及模块** | 基础设施 + `demo`（mock 数据域 + showcase）+ `.claude` 工程系统 |

## 本版关键定版（2026-12-25 用户拍板）

1. agents/workflows 退役：流程 = project-dev + review-process.md；质量 = `npm run check` 九连机器闸门。
2. 验证口径：**每批改动必跑双端 verify + check**；`build:*` / 装依赖仍需用户明确要求。
3. mock 与 DEMO_MODE 共存：DEMO_MODE 管会话/权限，USE_MOCK（`config/mock.js`）管 demo 数据域。
4. CLAUDE.md ≤12KB / QUICK_START ≤4KB（check:docs 守卫，超限分流不调上限）。

## 验证记录

| 项 | 结果 |
|---|---|
| 双端 verify（每批） | ✅ 4 轮全过 |
| `npm run check` 九连 | ✅（refs/api/http/docs/components/symbols/access/list/templates） |
| `check_env`（含 USE_MOCK 拦截） | ✅ |
| USE_MOCK 生产启动即抛 | 未单独 runtime 验证（与 DEMO_MODE 同款护栏，后者 v1.0.0 已实测） |
| 真机 / 开发者工具 / 联调 | 未执行（本机无开发者工具） |

## 下一步

1. 评审（review-process.md）：用户决定是否新开评审窗口；范围 `.last-sync(7b7b6ad)..HEAD`
   （含 12-01 组件迁移两笔未走记录流程的提交）。
2. 评审收口后写 `.last-sync` = 最终 HEAD。
3. 真机回归清单见 `versions/v1.1.0/CHANGELOG.md` §二。
4. 接新项目时：按 README 填占位 → 换权限码/endpoints → 去演示化（含 src/mock/）→ 清空本文件重写。

## 已知阻塞

无。