---
name: rule-ui-components
description: 在本工程写界面 UI、要选组件（按钮/输入/弹窗/列表/表格/上传/日期/头像/角标/进度条/附件/手势切页签…）、要封装自定义公共组件、或发现 uview 组件不生效/easycom 报错时使用。规定 easycom 免 import 规则、color 类 prop 必须走 config/theme.js、本工程自有 50 个 app-* 组件的真实 props（UI Kit + App Shell，2026-12-25 回灌批 +12）、组件优先/复用判据，以及自定义组件的目录与命名约定。
---

# rule-ui-components

**造任何 UI 之前，先查 `src/components` 与 `.claude/project-meta/ui-kit.md`**：
项目自有 `app-*` 已覆盖按钮 / 输入 / 弹层 / 列表 / 筛选 / 上传 / 日期等，**必须复用**；
未覆盖的再翻 uview 组件源码（`src/uni_modules/uview-plus/components/<name>/<name>.vue` 的 props / JSDoc），仍没有才新建组件。

## 组件优先（2026-12-01 用户定版）

- 写界面前先查 `src/components` 与 `.claude/project-meta/ui-kit.md`；有现成组件必须复用，没有才新建。
- 同一结构在页面出现 ≥2 次、或带交互/状态 → 抽 UI Kit / App Shell；页面只留业务数据与一次性布局，禁止重复写同类 markup / CSS。
- UI Kit 契约：零 `api/` `services/` `store/` `mock/` `composables/` `config/` 依赖、props/events/slots、样式集中一组 CSS 变量、无 `#ifdef`、不新增 uview 依赖；App Shell 有业务依赖时文件头标「项目级，不追求跨项目移植」。
- 纯视觉 token 组合（`.card` / `.tag` / `.tip` 等）留 scaffold 类；一次性业务块不强行组件化。
- 新组件同步登记 `.claude/project-meta/ui-kit.md` + 本文件，并在 `pages-sub/showcase` 有示例；改组件样式只改组件一处，不在页面覆盖。

## 用法约定

### 1) 组件怎么引：easycom，不 import

`pages.json` 已配：
```json
"easycom": { "autoscan": true,
  "custom": { "^u--(.*)": "...", "^up-(.*)": "@/uni_modules/uview-plus/components/u-$1/u-$1.vue",
              "^u-([^-].*)": "@/uni_modules/uview-plus/components/u-$1/u-$1.vue" } }
```
- `<u-xxx>` / `<up-xxx>` 直接写，**不需要 import**；`main.js` 里也不再 `app.component()`。
- 项目自有组件同理自动注册（`components/<name>/<name>.vue` 目录名 = 标签名）：
  `<app-modal />` `<app-toast />` `<app-loading />` `<app-skeleton />` `<app-list-state />` `<app-navbar />` `<app-tabbar />` `<app-refresher />` `<app-form-row />` `<app-form-picker />` `<app-option-sheet />` `<app-input />` `<app-slider />` `<app-switch />` `<app-seg-tabs />` `<app-icon />` `<app-chevron />` `<app-section />` `<app-button />` `<app-icon-button />` `<app-footer-bar />` `<app-search />` `<app-option-list />` `<app-filter-chips />` `<app-filter-sheet />` `<app-entry-grid />` `<app-result-row />` `<app-list-row />` `<app-field-editor />` `<app-field-text />` `<app-field-options />` `<app-field-datetime />` `<app-field-upload />` `<app-chat-composer />` `<app-chip-group />` `<app-field-block />` `<app-result-head />` `<app-hud-page />` `<app-avatar />` `<app-bottom-sheet />` `<app-progress-bar />` `<app-count-badge />` `<app-image-strip />` `<app-attachment-list />` `<app-action-tiles />` `<app-footnote />` `<app-broom />` `<app-entity-card />` `<app-filter-editor />` `<app-swipe-tabs />`。
- `main.js` 只装插件：`app.use(uviewPlus)`（这是唯一必要的注册，个别全局方法如 `uni.$u` 依赖它）。

### 2) 场景 → 先考虑这些组件

| 要做的东西 | 首选 |
|---|---|
| 按钮 | **统一用 `<app-button>`**（`variant/size/block/loading/disabled/openType`）；行内小按钮 `size="sm"`，主 CTA `size="lg" block`。scaffold `.btn*` 已删除，不要再用 |
| 文字/图标/图片 | 图标**统一 `<app-icon>`**（唯一适配层，不直接写 `u-icon`）；`u-image`（带加载失败兜底）/ `u-text` / `u-avatar` / `u-tag` / `u-badge` |
| 输入 | **首选 `<app-input>`**（input/textarea 二合一）/ 编辑层 `<app-field-text>`；需要校验骨架的复杂表单才用 `u-form` + `u-form-item`（配 app-input 或 u-input） |
| 选择 | **首选项目组件**：表单行 `<app-form-picker>`、选项卡 `<app-option-list>`、编辑层 `<app-field-options>` / `<app-field-datetime>`、开关 `<app-switch>`、滑块 `<app-slider>`、分段 `<app-seg-tabs>`、胶囊组 `<app-chip-group>`；未覆盖的才用 uview：`u-calendar` / `u-cascader` / `u-rate` / `u-number-box` / `u-picker`（多列联动）等 |
| 搜索 | `<app-search>`（readonly 入口 / editable 检索两形态）；⚠️ 先确认后端支持关键词字段 |
| 弹层容器 | 单选抽屉 `<app-option-sheet>`、底部筛选 `<app-filter-sheet>`（原生 fixed，不用 u-popup）、通用底部弹层壳 `<app-bottom-sheet>`（内容/footer 全插槽）；确认框走 `useModal` + `<app-modal>`（**别用 u-modal**）；未覆盖的才 `u-popup` / `u-action-sheet` |
| 提示反馈 | `<app-toast>`（配 `services/toast`）/ `useModal` + `<app-modal>` / `<app-loading>`；uview 的 `u-notify` / `u-alert` / `u-empty` / `u-no-network` / `u-overlay` / `u-tooltip` / `u-popover` 按需 |
| 列表结构 | `<app-list-row>`（菜单行，`count` 红圈角标）/ `<app-result-row>`（结果行）/ `<app-result-head>`（摘要行）/ `<app-section>`（区块标题）/ `<app-entity-card>`（实体行卡：head/body/actions + 状态点）；设置页那种一行一项也可 `u-cell` + `u-cell-group` |
| 头像/角标/进度 | `<app-avatar>`（图片/首字回退，muted 置灰）/ `<app-count-badge>`（>99→99+、≤0 不渲染，overlay 挂宿主）/ `<app-progress-bar>`（sm/md/lg × primary/muted）；不再用 `u-avatar` / `u-badge` / `u-line-progress` 重写 |
| 附件/图片条 | 文档附件 `<app-attachment-list>`（只读 / editable+uploader 进度重试）；本地图片预览条 `<app-image-strip>`（只展示与 emit，选图由页面做） |
| 动作面板/附注 | `<app-action-tiles>`（"+"展开瓦片，open 样式收拢）/ `<app-footnote>`（附注+强调后缀）/ `<app-broom>`（纯 CSS 扫帚，清空/全部已读） |
| 手势切页签 | `<app-swipe-tabs>`（左右滑与 seg-tabs 共享 v-model，不画页签）；整页手势用 `app-hud-page` 的 `swipe` prop 绑 `useSwipeTabs()` |
| 列表四态 | `<app-list-state>` 直传 `useList` 状态（骨架→空→失败→加载更→到底），页面不写 v-if 链 |
| 入口宫格 | `<app-entry-grid>`（row / tall 两变体，1~4 列） |
| 表单布局 | 横排字段行 `<app-form-row>`、下拉/日期/时间 `<app-form-picker>`、竖排字段块 `<app-field-block>`；全屏编辑层 `<app-field-editor>` + `app-field-*` 控件 |
| 上传 | **首选 `<app-field-upload>`**（选择/预览/删除/进度/重试；`uploader` 由页面注入，内部由页面走 `curl.upload`）；未覆盖形态才 `u-upload` |
| 筛选 | 已选条件 `<app-filter-chips>` + 底部筛选层 `<app-filter-sheet>` + 选项卡片 `<app-option-list>` + 单维全屏编辑 `<app-filter-editor>`（text/options 两维，套 field-editor 壳） |
| 底部操作栏 | `<app-footer-bar>`（固定贴底 + 安全区）；旧 `app-bottom-bar` 仅兼容保留，新代码不要用 |
| 页面壳 | `<app-hud-page>`（navbar + 全局反馈 + 可选下拉 + scroll-view + tabbar 的成套壳）；新 tab 页不要再手拼 |
| 长列表性能 | `u-list` / `u-virtual-list` / `u-refresh-virtual-list`（几千条必须用，不能一次渲染完） |
| 布局 | `u-row` + `u-col`（12 分栏）/ `u-grid` + `u-grid-item` / `u-box` / `u-sticky` / `u-safe-bottom` / `u-status-bar` / `u-transition` / `u-back-top` |
| 数据展示 | `u-card` / `u-table`(`u-tr/u-th/u-td`) / `u-swiper` / `u-scroll-list` / `u-waterfall` / `u-album` / `u-tabs` / `u-navbar` / `u-tabbar` / `u-steps` / `u-index-list` / `u-dropdown` / `u-pagination` |
| 进度/数值 | `u-line-progress` / `u-circle-progress` / `u-count-to` / `u-count-down` |
| 富文本/特殊 | `u-parse`（HTML）/ `u-markdown` / `u-read-more` / `u-qrcode` / `u-barcode` / `u-poster` / `u-cropper` / `u-canvas` / `u-copy` |

### 3) 组件的颜色：只从 `config/theme.js` 拿

uview 的 `color` / `textColor` / `iconColor` / `activeColor` 这类 prop **只收字符串**，读不到 SCSS 变量，所以有 JS 镜像：

```js
import { theme } from '@/config/theme';
<u-icon name="info-circle-fill" :color="theme.primary" />
<u-empty :icon-color="theme.textMuted" :text-color="theme.textMuted" />
```

`config/theme.js` 当前可用键（与 `theme.scss` 同值，管理端紫色体系）：

- 主色：`primary` `primaryDark` `primaryDeep` `primaryLight` `primaryMid` `secondary`
- 数据强调：`data`
- 语义色：`success` `successDark` `successLight` `warning` `warningDark` `warningLight` `warningText` `warningTextSoft` `danger` `dangerDark` `dangerLight` `info` `infoDark` `infoLight` `purple` `purpleLight` `tagWarmBg` `tagWarmFg`
- 文字：`textTitle` `textMain` `textSub` `textMuted` `textDisabled` `textInverse` `textOnPrimary` `textOnAurora` `textOnYellow`
- 背景/填充：`bgPage` `bgCard` `bgFill` `bgFillWeak` `bgFillChip` `bgHover` `navSolid`
- 描边：`border` `divider` `borderHero` `lineChip`
- 占位：`iconPlaceholder`
- 尺寸：`sizeTabbarH`（rpx，页面布局算术用）

**样式表里**（`<style scoped>`）反过来：用 SCSS 变量 `$color-primary`，**不要** import `theme.js` 去拼字符串。改主色时 `common/css/theme.scss`（真源）和 `config/theme.js`（镜像）**两处一起改**。

不需要传色的场景：主色/文字色/边框色已被 `base.scss` 里 `page { --up-primary: … }` 覆盖，按钮、开关、选中态**自动跟项目 token**，别逐个组件传色。

### 4) 项目自有组件（`components/`，easycom 自动注册，别重写）

全部为 `components/<name>/<name>.vue`，页面直接写标签、无需 import：

**分类（2026-12 组件库迁移定版）**
- **UI Kit（可移植）**：`app-icon` `app-chevron` `app-section` `app-button` `app-icon-button` `app-footer-bar` `app-search` `app-input` `app-form-row` `app-form-picker` `app-slider` `app-switch` `app-option-list` `app-filter-chips` `app-filter-sheet` `app-filter-editor` `app-entry-grid` `app-result-row` `app-list-row` `app-field-editor` `app-field-text` `app-field-options` `app-field-datetime` `app-field-upload` `app-chat-composer` `app-seg-tabs` `app-swipe-tabs` `app-skeleton` `app-option-sheet` `app-chip-group` `app-field-block` `app-result-head` `app-avatar` `app-bottom-sheet` `app-progress-bar` `app-count-badge` `app-image-strip` `app-attachment-list` `app-action-tiles` `app-footnote` `app-broom` `app-entity-card`；零 `api/`、`services/`、`store/`、`config/` 依赖（登记例外见下）、props/slots/events、样式一组 CSS 变量。
- **App Shell（项目级）**：`app-hud-page` `app-navbar` `app-tabbar` `app-modal` `app-toast` `app-loading` `app-refresher` `app-list-state`；依赖本项目的路由/登录/全局 store/页面壳约定，不追求跨项目移植。
- **模板遗留业务件**：`app-brand`（绑定页 / 首页启动态品牌区）· `app-bottom-bar`（旧底栏，新代码用 `app-footer-bar`）· `app-uploader`（绑定 `services/uploader`，新表单用 `app-field-upload`）。
- **例外**：`app-icon` 是唯一直接依赖 uview `u-icon` 的适配层；`app-option-sheet` 仍依赖 `u-popup`（文件头已标注，待后续迁移）；`app-bottom-sheet` 同依赖 `u-popup`（2026-12-25 登记）；`app-skeleton` 包装 `u-skeleton`；`app-slider` import `config/theme.js`（原生 slider 色 prop 只收字符串，零依赖拿不到 SCSS token，默认色取 JS 镜像、换肤自动跟色，2026-12-01 登记）；`app-swipe-tabs` import `composables/useSwipeTabs.js`（零外部依赖的纯手势 composable，2026-12-25 登记）；`app-avatar` import `utils/text.js` 的 `avatarText`（utils 纯函数不在禁令清单）；`app-list-state` 渲染委托 uview `u-empty` / `u-loadmore` / `u-loading-icon`（状态编排类，见「本文件独有的坑」）。

| 组件 | 用途 | 关键 props / 事件 |
|---|---|---|
| `<app-modal />` | 全局弹窗渲染方，配合 `composables/useModal` | 每页挂一次；`close: true` 才允许点蒙层关闭 |
| `<app-toast />` | 全局 toast 渲染方，配合 `services/toast` | 每页挂一次；未挂时自动降级 `uni.showToast` |
| `<app-loading />` | 全屏 loading 渲染方 | `show`(默认 null=全局模式)、`text`、`image`、`mask`(默认 false) |
| `<app-skeleton />` | 骨架屏（包装 u-skeleton） | `loading`、`type`(list/card/text)、`rows`、`count`、`animate` |
| `<app-list-state />` | 列表状态编排：骨架→空→失败（有旧列表 `hasItems` 时只补一行重试）→加载更→到底→显式加载更多 | 直传 useList 的 `firstLoading/empty/error/hasItems/loading/finished`；可选 `more`（开启显式加载更多）、`loaded/total/moreText`；`@retry`、`@more` |
| `<app-navbar />` | 自绘顶栏（pages.json `navigationStyle: custom`） | `title`、`brand`、`subtitle`、`showBack`、`backFallback`、`manualBack`（返回只 emit 交页面）；`right`/`title-extra` 插槽；品牌档 Logo 图走 `BRAND_LOGO_IMAGE`（空/失败回退字标）；高度问 `platform.getLayout()`；`@back` |
| `<app-tabbar />` | 自绘底部导航（可选中间 AI FAB） | `current`、`items`(`[{key,label,icon,page,ai?}]`)；`items` 为空不渲染 |
| `<app-refresher />` | 下拉刷新指示器（三段态 + 自带浮层壳） | 配合 `usePullRefresh`：`show/state/lastAt/offset/top/tone` |
| `<app-hud-page />` | HUD 页壳（App Shell，项目级） | `title/brand/subtitle/showBack/backFallback`、`current`、`tabItems`、`pull`、`scrollY/pageClass/rootStyle/bodyClass/bodyStyle/bodyTabbar`、`keyboardAvoid`、`pageScroll`、`loadingMask`、`swipe`（useSwipeTabs 返回值，整页手势）、`manualBack`；默认插槽=body，`fixed` 插槽=固定内容；`@scrolltolower`、`@back` |
| `<app-icon />` | 图标适配层（UI Kit 唯一允许碰 uview 的组件） | `name/size/color/top/bold`；默认 `color="inherit"` |
| `<app-chevron />` | 行内箭头（收敛三套 › 的光学校准） | `direction`(right/down)、`size`、`color`、`latin` |
| `<app-section />` | 区块标题行（竖条 + 标题 + 右侧操作） | `title/aside/arrow/asideLatin`；`aside` 插槽；`@aside` |
| `<app-button />` | 通用按钮（吸收原 app-cta） | `variant`(primary/ghost/soft/danger/default)、`size`(sm/md/lg)、`block/loading/disabled/openType`；`icon` 插槽；`@tap` |
| `<app-icon-button />` | 圆形图标按钮 | `icon/iconSize/variant/size/disabled/openType`；`@tap` |
| `<app-footer-bar />` | 底部操作栏（固定贴底 + 安全区） | `fixed`(默认 true)、`safeArea`(默认 true)；默认插槽 |
| `<app-search />` | 搜索框（首页 readonly 入口 / 检索页 editable） | `v-model`、`readonly/placeholder/size/clearable/mic/confirmType/maxlength/disabled`；`@tap/@confirm/@clear/@mic/@focus/@blur` |
| `<app-option-list />` | 选项卡片列表（单选/多选、1/2 列） | `options`(`[{value,label,desc?,disabled?}]`)、`v-model`、`multiple/columns/allowDeselect`；`@change` |
| `<app-filter-chips />` | 已选筛选 chips + 添加条件 | `filters`(`[{key,typeLabel,label}]`)、`editable/addText`；`@remove(key)`、`@add` |
| `<app-filter-sheet />` | 原生 fixed 底部筛选层（草案 + 重置/应用，不用 u-popup） | `v-model:show`、`groups`(`[{key,label,multiple,options}]`)、`model-value`、`title/subtitle/resetText/applyText/emptyText`；`@apply(value)`、`@reset` |
| `<app-entry-grid />` | 入口宫格（首页/我的/AI 技能卡） | `items`(`[{key,label,desc,icon,color?,tone?}]`)、`columns`(1~4)、`variant`(row/tall)；`@pick(item)` |
| `<app-result-row />` | 结果行 / 案例行 | `title/meta/linkText/status({text,tone})/divider/last`；`title/aside/meta/body/foot` 插槽；`@tap`、`@link` |
| `<app-list-row />` | 菜单行（标题+描述+徽章+箭头） | `title/desc/badge/count/arrow/divider`（count>0 红圈角标优先于 badge，=0 回落）；`prefix/suffix` 插槽；`@tap`（内部 @click.stop 防冒泡） |
| `<app-form-row />` | 表单行（左标签 + 右值/箭头） | `label/required/value/placeholder/arrow/unit/missing/divider/hint/error/wrapValue`（`wrapValue` 按换行完整展示多行值；旧名 `wrap` 兼容）；prefix/suffix 具名插槽 |
| `<app-form-picker />` | 表单行选择器（下拉/日期/时间，原生 picker 包 app-form-row） | `v-model`、`mode`(selector/date/time)、`options`(`[{value,label}]`)、`label/required/placeholder/divider/error/min/max/arrow`；`@change(value)` |
| `<app-chip-group />` | 单选胶囊 chip 组 | `v-model`、`items`(`[{value,label}]`)、`scrollable`、`compact`、`ghostText`；`@change(value)`、`@ghost` |
| `<app-field-block />` | 竖排字段块（label 上 + 控件下） | `label/required`；默认插槽=控件（通常 app-input） |
| `<app-result-head />` | 结果摘要行（数量 + 排序/筛选入口） | `prefix/count/suffix/busyText`、`actionPrefix/actionText/actionVariant`(link/chip)；`@action`；顶部间距用宿主 CSS 变量 `--rhead-margin-top` |
| `<app-slider />` | 滑块（原生 slider 包装，主色轨道 + 右侧数值） | `v-model`、`min/max/step/disabled/showValue/unit`、`activeColor/backgroundColor/blockColor/blockSize`；`@change/@changing` |
| `<app-switch />` | 开关（自绘轨道 + 圆点） | `v-model`、`disabled`；`@change` |
| `<app-input />` | 表单输入框（input/textarea 二合一，只转发键盘事件） | `v-model`、`variant`(default/plain/composer)、`multiline`、`type`、`password`、`maxlength`、`confirm-type`、`cursor-spacing`(默认 24)、`adjust-position`、`auto-height`；`@confirm/@focus/@blur/@keyboardheightchange`；键盘高度由页面 `useKeyboardOffset()` 全局监听，根节点绑其 `style` |
| `<app-chat-composer />` | 贴底对话输入区 | `v-model`、`placeholder/maxlength/disabled/loading/confirmType/showVoice/keyboardOpen/adjustPosition/bottomGap`；`voice/send/footer` 插槽；`@send(value)/@voice/@confirm/@focus/@blur/@keyboardheightchange` |
| `<app-field-editor />` | 全屏字段编辑层壳 | `show/title/description/confirmText/cancelText/confirmLoading/confirmDisabled/save/autoFocus/value/topInset/fill/scrollable`；默认插槽作用域 `{ value, focusReady, shouldFocus }`，`description/footer` 插槽；`@cancel/@confirm/@save-error`；**无 save → 按钮「确认」；传 save → 按钮「保存」，内部 loading、成功后关闭**；`fill`=控件区撑满剩余高度（长列表），`scrollable`=可滚控制区（不足一屏紧跟内容，超高/键盘压缩收缩滚动；与 fill 同传 fill 优先，footer 并入滚动内容）；`defineExpose({ handleBack })` 供页面 onBackPress |
| `<app-field-text />` | 编辑层文本控件（plain 输入 + 字数 + 提示） | `v-model`、`multiline/maxlength/placeholder/autoHeight/focus/adjustPosition/hint` |
| `<app-field-options />` | 编辑层选项控件（单选/多选/下拉式） | `v-model`、`options`(`[{value,label,desc?,disabled?}]`)、`multiple/columns/searchable/min/max` |
| `<app-field-datetime />` | 编辑层日期/时间控件（原生 picker） | `v-model`、`mode`(date/time/datetime)、`format/min/max/placeholder` |
| `<app-field-upload />` | 编辑层/表单上传控件（选择/预览/删除/进度/重试） | `v-model`、`maxCount/accept/maxSize/uploader/disabled/addText`；accept=`image/file/both/media/album-file`（media 走 chooseMedia 三级回落收图+视频，视频出首帧 thumb；album-file 动作面板）；uploader 返回的额外业务字段（object_key 等）保留在文件项上；`@add/@remove/@preview/@retry/@error`；不内置自动上传，uploader 由页面传入 |
| `<app-option-sheet />` | 单选选项底部抽屉 | `show/title/options/current/emptyText`；`@pick`、`@update:show` |
| `<app-seg-tabs />` | 分段 Tab | `items`(`[{label,value,count?,icon?}]`)、`v-model`、`variant`(solid/underline/pill/icon/scroll)；count>0 内嵌红圈角标，icon 仅 icon 款，scroll 档整宽出血适合 5+ 页签；`@change` |
| `<app-avatar />` | 头像（图片/首字回退） | `src` `name` `fallback` `size` `fontSize` `muted`；图片缺失/失败回退首字（avatarText 按码点取，emoji 不截半） |
| `<app-bottom-sheet />` | 底部弹层壳（u-popup 底座） | `v-model:show`、`title/subtitle/cancelText`；默认插槽=内容，`footer` 插槽传了替代默认取消行；`@close/@cancel` |
| `<app-progress-bar />` | 细进度条 | `value/max/size`(sm/md/lg)、`tone`(primary/muted)；百分比安全裁剪（0~100） |
| `<app-count-badge />` | 红圈数字角标 | `count/max`(默认 99，超出 99+)、`overlay`（挂宿主右上角，宿主须 position:relative）、`size`(sm/md)；≤0 不渲染 |
| `<app-image-strip />` | 本地图片预览条 | `items`(`[{key,src}]`)、`max/showAdd/removable/showCount/addText`；`@remove(key)/@tap(item)/@add`——只展示与 emit，不选图不上传 |
| `<app-attachment-list />` | 附件列表（只读/可编辑） | `v-model:items`、`editable/maxCount/maxSizeMB/acceptExts/uploader/addText`；editable 时校验+uploader 上传+进度/重试；`@add/@remove/@tap/@retry/@error` |
| `<app-action-tiles />` | 动作瓦片面板 | `items`(`[{key,label,icon}]`)、`open`（收起用样式收拢，MP 无 transition 不 v-if 卸载）、`divided`；`@pick(item)` |
| `<app-footnote />` | 附注/免责文案 | `text/accent`（强调后缀） |
| `<app-broom />` | 纯 CSS 扫帚图标 | 无 props；currentColor 跟色（清空/全部已读按钮内嵌） |
| `<app-entity-card />` | 实体行卡 | `status`(`{text,tone}`: ok/warn/off)、`muted/actions/tappable`；`head/default/actions` 插槽（MP 多节点插槽需页面自包 flex 行容器）；`@tap` |
| `<app-filter-editor />` | 筛选维度全屏编辑器 | `v-model:show`、`v-model`、`kind`(text/options)、`title/options/placeholder/topInset/multiple/columns/searchable/max`；套 field-editor 壳（fill 模式）；`@confirm/@cancel` |
| `<app-swipe-tabs />` | 左右滑手势切页签 | `v-model`、`keys`(页签值数组)、`disabled/threshold`；与 seg-tabs 共享 v-model，不画页签不滑内容；`@change`；整页手势用 hud-page 的 `swipe` prop |

要点：

- **新页面优先用 `app-hud-page`**：它内部挂 navbar / modal / toast / loading / 可选 refresher / scroll-view / 可选 tabbar；tab 页传 `current` + `tabItems`，子页传 `show-back`，**含输入框的表单页传 `page-scroll`**（页面自身滚动 + 键盘余量，iOS 键盘只滚「页面」）。禁止再手拼 navbar + 全局渲染器。
- 三个全局渲染器（modal / toast / loading）**每个页面模板各挂一次**；`app-hud-page` 统一挂，子页各自挂；缺 toast/loading 时服务层会降级原生，但不推荐。
- `app-list-state` 的状态优先级在组件内定义一次，页面不要自己写 v-if-v-else 状态链。
- `app-navbar` 的栏背景必须与 `pages.json` 窗口底色同值（`$nav-solid`），否则下拉回弹露色差。
- `app-refresher` 的状态由 `usePullRefresh` 给，页面不自己存进行态；浮层壳已内聚，不要再包 wrapper。`top` 默认取导航栏总高；**没有导航栏的页面必须传滚动区上沿 y**（`layout.statusBarHeight`），`tone="aurora"` 用于页面上方是极光/深色。
- `app-tabbar` 不再硬编码业务 tab：`items` 由页面 / `app-hud-page` 的 `tabItems` 传入，`page` 必须是 `pages.json` 的 tabBar 页。
- `app-button` 根节点是原生 `<button>`（为 open-type 能力）；外距挂宿主 class，组件自带 `block` 控满宽。
- UI Kit 组件的依赖/样式/可移植验收标准见 `.claude/project-meta/ui-kit.md`（新增组件照其中骨架写）。

## 本文件独有的坑

- `u-section` 这个坑长什么样：uview-plus 的 `u-section` 目录下只有 `section.js`（props 定义）、**没有 `.vue`**，easycom 解析不到且**不报错**，表现为整块标签凭空消失。同类问题用「先放一个显眼组件试渲染」定位。
- 属性/事件全量以官网为准：<https://uview-plus.jiangruyi.com/components/intro.html>；速查表只帮你选型，签名不清就读 `uni_modules/uview-plus/components/u-xxx/u-xxx.vue` 的 props（带 JSDoc）。
- 项目自有 `app-*` 组件分两形态：状态编排类（modal / skeleton / list-state / loading）自己不画按钮、输入框、空态，可见态一律来自 store（`modalState` / `loadingState` / `toastState`）再由组件渲染或委托 uview；视觉自绘类（navbar / refresher / seg-tabs / button / field-*）色值靠 `theme.scss` token。
- `app-skeleton` 的灰块色靠 `--up-skeleton-bg-color` / `--up-skeleton-shimmer-color` 映射 token（`u-skeleton` 内部读这两个变量），换色板时骨架自动跟色，不用改组件。

## 硬性禁令（MUST / MUST NOT）

- **跨分包共用的组件必须放主包 `components/app-*`**：分包之间禁止互引；同一形态在 ≥2 个分包要用时就提升。
- 写任何 UI 前先查 uview 组件源码；禁止重复实现 uview 已有的视觉控件。
- 组件一律走 easycom（`u-*` / `up-*`、`components/<name>/<name>.vue`）；禁止手工 import 注册与 `app.component()`。
- 组件的 `color` 类 prop 只收字符串 → 取 `config/theme.js`；样式表里用 SCSS 变量，禁止 import `theme.js` 拼字符串。
- 禁止修改 `uni_modules/uview-plus` 源码；定制走 prop、插槽，或外层包一个 `app-*` 组件。
- ⚠️ **`u-popup` 的根节点自带 `flex: 1`**：作为 `.hud-page`（flex 列）直接子项时会与滚动区瓜分高度。
  已由 `styles/scaffold.scss` 的 `.u-popup { flex: none !important; }` 全局兜住；新页不要再包宿主，
  也不要引入其它自带 `flex: 1` 的弹层/容器根节点。小程序端样式隔离可能让该规则打不到内部节点，
  退路是给弹层传 `class`（页面样式能命中宿主）或页面侧包一层不增长的 `view`。
- **分隔线不要靠跨实例的兄弟选择器**：行/项是自定义组件时，两个实例内部根节点隔着各自宿主、不是相邻兄弟
  （MP 端宿主是真实元素，H5 侧不产生宿主 DOM）→ `.a + .a` 真机不生效。行是组件时由组件按 prop 画线
  （`app-form-row` 的 `divider`），调用方给分组内第 2..n 行显式传。
- **会弹软键盘的输入不进弹层**：
  - 多字段表单 → 独立整屏页；目标是独立页且只有一个输入项 → 页内直接 `<input>`，不要二次跳转。
  - 纯选择 / 确认 / 单选 → 弹层优先（`u-popup` / `u-picker` / `app-option-sheet`）。
  - **弹层里永远不放 `<input>` / `<textarea>`**——微信 `adjust-position` 会把 fixed 弹层顶飞。
- **页内 `<input>` 挂 `confirm-type` + `@confirm` 提交**（进页自动 focus 尤其）：键盘完成键直接提交，
  避免下方确认按钮被顶出可视区。⚠️ 微信端 `confirm-type` 仅 `type="text"` 生效，iOS 数字键盘无回车键，
  数字/金额档不能依赖键盘提交。多行 `textarea` 不挂（回车留给换行）。
- **默认插槽是「默认内容」的 fallback——传了就顶掉**：附加件（芯片 / 徽章 / 单位）走 prop 或具名插槽。
- 禁用 `u-section`（当前版本无 `.vue` 实现，easycom 解析不到，静默不渲染）。
- **复用判据（2026-12-01 定版）**：同一段结构出现在两页 → **抽成 `app-*` 组件（UI Kit）**；只有纯视觉 token 组合才进 scaffold；只是逻辑重复 → 抽 `composables/`；一次性的业务块留在页面。禁止在第二个页面复制 CSS 或再抄一遍 markup。
  - **执行口径：不用数出现次数，「想抄」这个动作就是触发点**。写第一处时无法预知会不会复用，按一次性块现写即可；写新页时若发现自己正要从既有页面搬 markup / CSS——这一刻就是「第 2 次出现」，先抽组件再在两页引用，不要把复制品带进第二个页面。跨页重复 markup / CSS 是 reviewer 收口的检查项。