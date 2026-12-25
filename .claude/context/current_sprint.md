# context/current_sprint.md — 当前迭代上下文

> **用途**：会话之间的**短期上下文**（当前在做什么、卡在哪、下一步）。
> 与 `.claude/memory/` 的区别：memory 是**长期知识**，本文件是**当下状态**（做完即清空）。
>
> **更新时机**：迭代开始 / 迭代结束 / 遇到阻塞。**至少每轮改动结束更新一次。**

最后更新：2026-12-25（干净分发起点）

---

## 当前状态

| 项 | 值 |
|---|---|
| **模板版本** | v1.1.0 内容已落地（组件 53 目录 / check 九连 / mock 共存 / CLAUDE.md ≤12KB） |
| **分发口径** | 模板期版本工作记录已清档（versions/ 只留 .gitkeep，照 C 仓「干净分发起点」实践）；明细在 git 历史 |
| **评审** | ✅ 1 轮通过（无 P0，报告 versions/v1.1.0/review.md）；P1×3 + P2×7 全部修复（c8acf22，已推远端）；用户决定不再复评（2026-12-25 收口） |
| **真机/联调** | 未执行（本机无开发者工具）；接真后端后按 README 验证 |

## 接新项目时（下一步）

1. `bash init.sh` 改名 / 填 appid / 填域名；`grep -rn 'REPLACE_'` 清零。
2. `.env.*.local` 填 `VITE_API_KEY`（按 source）；`config/app.js` 的 `edition` 与后端 `EditionList` 对齐。
3. 换真实权限码 / `config/access.js` / `config/endpoints.js`；后端自建 RBAC 登录/绑定（沿用 5800x 码）。
4. 去演示化（README §4.1，含 `src/mock/` 与 `VITE_USE_MOCK`）；确认 `.env.production` 两个开关均 false。
5. **清空本文件，按新项目迭代重写**；首个版本从 `versions/v1.0.0/` 建档。

## 已知阻塞

无。