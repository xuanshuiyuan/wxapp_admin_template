# demo · 变更沿革

> 只记本模块**行为 / 口径**变化。普通样式、文案不记。
> 格式：`## vX.Y.Z（YYYY-MM-DD）` + 一行结论 + 受影响 block id。

## v1.0.0（2026-11-26）

- 从业务工程抽离时建立：演示页（请求 / 上传 / 权限点）、示例页 A（列表四态）、
  示例页 B（跳页取值）、演示会话、连通性自测接口。
- 受影响 block：`permission-menu` / `home-submenu-rule` / `page-admission` /
  `entry-vs-action-code` / `demo-mode` / `demo-request-self-test`（全部新建）。

## v1.1.0（2026-12-25）

- 回灌 C 仓演进：新增 mock 数据域（`VITE_USE_MOCK` 门面换源，demo 页经 `@/mock` 取数，
  与 DEMO_MODE 互补）；useList 换 latest-wins 内核（返回刷新口径不变）；
  组件移植批 12 新增 / 5 演进（showcase「移植」分类）。
- 受影响 block：`mock-data-domain`（新建）、`demo-mode`（措辞修正：常量 → 环境变量）。
- 版本档案已随「干净分发起点」清档（2026-12-25）；明细见 git 历史（commit 3122d6b..d60119a）。
