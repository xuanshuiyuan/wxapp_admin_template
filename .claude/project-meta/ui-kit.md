# UI Kit 组件规范（2026-12 组件库迁移定版）

> 适用范围：`src/components/app-*`。
> 迁移来源：`dxj_trivolt_wechat_mini_program`（12-01 首批 38 个）+ `wxapp_c_template` 12-25 移植批
> （12 新增 + 5 演进 + hud-page 合并）。当前 **50 个 UI Kit / App Shell + 3 个模板遗留件 = 53 个目录**；
> 遗留件 `app-brand` / `app-bottom-bar` / `app-uploader` 保留兼容。
> **UI Kit** 只做视觉与交互原语，可整体搬到另一个 uni-app 项目；
> **App Shell**（hud-page / navbar / tabbar / modal / toast / loading / refresher / list-state）
> 只服务本项目的页面壳与全局状态，不要求跨项目移植。
>
> 本文是新增/评审 UI Kit 组件的唯一模板；新增前先看这里，再照文末骨架写。

## 0. 组件优先（2026-12-01 用户定版）

- 做页面 / 模块前先查 `src/components` 与本文；有现成组件必须复用，没有才新建。
- 流程：**查组件（`src/components` + 本文）→ 有则复用 → 没有且会重复/带交互则抽组件 → 登记本文 + `rule-ui-components` → 在 `pages-sub/showcase` 加示例**。
- 同一结构在页面出现 ≥2 次、或带交互/状态 → 抽 UI Kit / App Shell；页面只留业务数据与一次性布局，禁止重复写同类 markup / CSS。
- UI Kit 契约见第 2 节；纯视觉 token 组合（`.card` / `.tag` / `.tip` 等）留 scaffold 类，一次性业务块不强行组件化。
- 新组件同步登记本文 + `rule-ui-components`，并在 `pages-sub/showcase` 有示例；改组件样式只改组件一处，不在页面覆盖。

## 1. 两类组件

| 类别 | 判据 | 例子 |
|---|---|---|
| **UI Kit** | 只做视觉与交互原语，可整体搬到另一个 uni-app 项目 | `app-icon` `app-chevron` `app-section` `app-button` `app-icon-button` `app-footer-bar` `app-search` `app-input` `app-form-row` `app-form-picker` `app-slider` `app-switch` `app-option-list` `app-filter-chips` `app-filter-sheet` `app-filter-editor` `app-entry-grid` `app-result-row` `app-list-row` `app-field-editor` `app-field-text` `app-field-options` `app-field-datetime` `app-field-upload` `app-chat-composer` `app-seg-tabs` `app-swipe-tabs` `app-skeleton` `app-option-sheet` `app-chip-group` `app-field-block` `app-result-head` `app-avatar` `app-bottom-sheet` `app-progress-bar` `app-count-badge` `app-image-strip` `app-attachment-list` `app-action-tiles` `app-footnote` `app-broom` `app-entity-card` |
| **App Shell** | 依赖本项目的路由 / 登录 / 全局弹层 / 页面壳约定，跨项目无意义 | `app-hud-page` `app-navbar` `app-tabbar` `app-modal` `app-toast` `app-loading` `app-refresher` `app-list-state` |
| **模板遗留业务件** | 管理端模板既有、不属于通用 UI Kit；保留兼容，不纳入新页面选型 | `app-brand`（绑定页 / 首页启动态品牌区）· `app-bottom-bar`（旧底栏，新代码用 `app-footer-bar`）· `app-uploader`（绑定 `services/uploader` 的业务上传件，新表单用 `app-field-upload`） |

App Shell 只收敛重复代码，不追求可移植；UI Kit 必须满足下面的验收清单。

**例外（已标注，非严格零依赖）**：`app-icon` 是唯一直接依赖 uview `u-icon` 的适配层；`app-option-sheet` 仍依赖 `u-popup`；`app-bottom-sheet` 同依赖 `u-popup`（2026-12-25 登记）；`app-skeleton` 包装 `u-skeleton`；`app-slider` import `config/theme.js`（原生 slider 色 prop 只收字符串，零依赖拿不到 SCSS token；默认色取 JS 镜像，换肤只改 theme 两处即自动跟色，2026-12-01 登记）；`app-swipe-tabs` import `composables/useSwipeTabs.js`（手势判定零外部依赖的纯 composable，随组件一并移植，2026-12-25 登记）。

> **2026-12-25 自 wxapp_c_template 回灌批（源头 dxj_trivolt；12 新增 + 5 演进 + hud-page 合并）**：
> - 新增 UI Kit：`app-avatar`（图片/首字头像，muted 置灰；依赖 utils/text.avatarText 纯函数）、`app-bottom-sheet`（底部弹层壳，footer 槽替代默认取消行）、`app-progress-bar`（底槽+渐变+安全百分比裁剪，sm/md/lg × primary/muted）、`app-count-badge`（红圈角标 >99→99+、≤0 不渲染，overlay/sm·md）、`app-image-strip`（本地图片预览条，只展示与 emit，不选图不上传）、`app-attachment-list`（附件列表，editable 时校验+uploader 上传+进度/重试）、`app-action-tiles`（动作瓦片面板，小程序不支持 transition，收起用样式收拢）、`app-footnote`（附注文案+强调后缀）、`app-broom`（纯 CSS 扫帚图标，currentColor 跟色）、`app-entity-card`（头/主体/动作行卡，多节点插槽需页面自包 flex 行容器）、`app-filter-editor`（筛选维度全屏编辑器，text/options 两维，套 field-editor 壳，依赖其 fill prop）、`app-swipe-tabs`（只识别左右滑手势，与 seg-tabs 共享 v-model，不画页签不滑内容）。
> - 演进同步：`app-field-editor` 增 `fill`（定位壳撑满）/`scrollable`（可滚控制区：不足一屏紧跟内容、超高/键盘压缩按剩余高度收缩+安全区；与 fill 同传 fill 优先）/`confirmDisabled`；`app-seg-tabs` 增 `variant`（solid/underline/pill/icon/scroll）与 items 可选 `count` 角标、`icon`；`app-list-row` 增 `count` prop（count>0 优先于 badge）+ `@click.stop` 防冒泡；`app-field-upload` accept 增 `media`（相机/相册图+视频，chooseMedia 三级回落）/`album-file`（动作面板），视频首帧 thumb，uploader 返回的额外业务字段（object_key 等）保留在文件项上；`app-navbar` 增 `manualBack`（返回只 emit back 交页面处理）、`right`/`title-extra` 插槽与品牌 Logo 图档（`config/app.js` 的 BRAND_LOGO_IMAGE，空/失败回退字标；**返回键宽保留本仓 `$size-icon-button` token，不采纳 C 的硬编码 56rpx**）。
> - App Shell 配套：`app-hud-page` 增 `swipe` prop（useSwipeTabs 返回值绑根节点，整页含空白区可触发）与 `manualBack` 透传 + `back` 事件；**保留本仓 tabItems 透传 / enable-flex / FAB 让位值（34/192/168rpx），不采纳 C 的 2-tab 无 FAB 口径**。
> - **刻意不同步**（本仓领先或 B 端特化）：`app-list-state`（本仓多 emptyRetryText 空串守卫 + `.state__more` flex 修复）、`app-form-row`（wrap 旧名兼容）、`app-refresher`（top prop + aurora 白系档）、`app-tabbar`（items 驱动 + AI FAB，C 是硬编码 2-tab）；theme.scss / scaffold.scss 零同步（两套视觉体系）。

## 2. UI Kit 验收清单

新增或修改 UI Kit 组件后逐条自检：

- [ ] **依赖干净**：不 `import` `api/` `services/` `store/` `mock/` `composables/` `config/`。
- [ ] **无业务语义**：组件内不写死业务文案、枚举值、接口字段名、路由；文案/选项/行为全部由 props 或 slot 传入。
- [ ] **props / slots 进，events 出**：不在组件内发请求、跳页、读写 storage；点击只 `emit`。
- [ ] **无 `#ifdef`**：端差异由调用方或 `services/platform` 处理，UI Kit 内部不写条件编译。
- [ ] **不直接依赖 uview**：图标统一走 `app-icon`（唯一适配层）或插槽；其它 uview 组件不进入 UI Kit。
- [ ] **样式自包含**：`<style lang="scss" scoped>`，不依赖页面 class 命中组件内部；不写 `::v-deep`。
- [ ] **可换肤**：颜色/尺寸/圆角/间距集中在组件顶部一组 CSS 变量，默认值取本项目 token；另一个项目只改这组变量即可。
- [ ] **文件头注释**：写清 props / events / 依赖 / 用法（照文末骨架）。
- [ ] **类名前缀**：`app-<组件名>__<元素>`，元素名 ≥3 字母且语义明确（避免 `fr` 这类 ColorUI 撞名）。

## 3. 样式契约

组件根节点先声明一组 CSS 变量，正文只消费变量：

```scss
.app-thing {
  // ---- 可移植配置：换项目只改这一段 ----
  --app-thing-color: #{$text-title};
  --app-thing-bg: #{$bg-card};
  --app-thing-radius: #{$rd-card};
  --app-thing-gap: #{$sp-2};
  // ------------------------------------
}
```

- 变量默认值来自 `common/css/theme.scss`（SCSS token），不写裸色值。
- 组件内部不再直接引用 token 的地方，一律 `var(--app-thing-xxx)`。
- CSS 变量会跨小程序自定义组件边界继承（uview 自身也依赖这一点），可放心用。
- 尺寸档位用 class 变体（`--sm` / `--md` / `--lg`），不要把尺寸塞进 props 再拼样式字符串。
- **App Shell 的样式兜底**：uni-app 默认给组件开 `addGlobalClass`，全局 app.wxss 类通常能进组件；`app-hud-page` 仍用 scoped 重声明一份 `.hud-page*`，作为防御性/高优先级兜底，不依赖 vendor 默认值。页面级动态样式走 `rootStyle/bodyStyle` 内联透传，`pageClass/bodyClass` 只作语义补充。

## 4. 事件与插槽约定

- `v-model`：`modelValue` + `update:modelValue`。
- 点击类事件统一 `tap`；输入确认 `confirm`；选择 `change`。
- 内容优先放默认插槽；图标、右侧附加件放具名插槽（`icon` / `trailing` / `aside`）。
- 默认插槽是「默认内容」的 fallback：传了内容就顶掉默认渲染，复合内容不要塞默认插槽。

## 5. 组件依赖（2026-12 终版）

| 组件 | 外部依赖 | 说明 |
|---|---|---|
| `app-icon` | uview `u-icon` | **唯一图标适配层**；其它组件/页面（含 App Shell 的 modal/toast）统一通过它出图标 |
| `app-option-sheet` | uview `u-popup` | 例外，文件头已标注；选项卡片已走 `app-option-list` |
| `app-skeleton` | uview `u-skeleton` | 骨架形状预设包装 |
| `app-slider` | `config/theme.js` | 例外（2026-12-01 登记）：原生 slider 色 prop 只收字符串，默认色取 theme JS 镜像，不在组件里写死品牌 hex |
| `app-bottom-sheet` | uview `u-popup` | 例外（2026-12-25 登记）：与 option-sheet 同款弹层底座；scaffold 已统一 `flex:none` |
| `app-swipe-tabs` | `composables/useSwipeTabs.js` | 例外（2026-12-25 登记）：手势判定纯 composable（零外部依赖），随组件一并移植；整页手势经 app-hud-page 的 swipe prop 绑根节点 |
| `app-avatar` | `utils/text.js`（avatarText） | utils 纯函数不在 UI Kit 禁令清单；首字按码点取，emoji/生僻字不截半 |
| `app-filter-editor` | 无外部（复用 field-editor / field-text / field-options） | 内部全是 UI Kit 组件，easycom 组合；依赖 field-editor 的 `fill` prop |
| `app-image-strip` / `app-action-tiles` | 无外部（图标走 app-icon） | 只展示与 emit，不选图不上传 |
| `app-list-state` | uview `u-empty` / `u-loadmore` / `u-loading-icon` + `app-chevron` | 状态编排类：可见态委托 uview 渲染，色经 `config/theme.js` 传入；`more` 开启时出显式「加载更多」行 |
| `app-hud-page` | App Shell 组件（navbar/modal/toast/loading/refresher/tabbar） | 项目级页壳 |
| `app-modal` / `app-toast` / `app-loading` / `app-list-state` / `app-navbar` / `app-tabbar` / `app-refresher` | `store/` / `services/` / `route` / `platform` | 项目级，不追求移植 |

## 6. 迁移到本模板时补的依赖

- `composables/useKeyboardOffset.js`：`app-hud-page` 的 `page-scroll` / `keyboard-avoid` 键盘让位。
- `store/toast.js` + `services/toast.js` 自绘分支：`app-toast` 的渲染状态与实例计数。
- `config/app.js` 的 `BRAND_LOGO_TEXT`：`app-navbar` 品牌档 Logo 单字。
- `config/theme.js` 的旧 UI Kit 兼容键（`primaryDeep` / `secondary` / `bgFillWeak` / `bgFillChip` 等）：组件 `color` 类 prop 的 JS 镜像。
- `theme.scss` 的兼容 token（`$rd-tile` / `$rd-tag` / `$rd-button` / `$rd-tab` / `$bg-fill-chip` / `$bg-fill-weak` / `$color-*-dark` / `$z-editor` 等）：组件样式引用，值已按管理端紫色体系推导。
- `composables/useSwipeTabs.js`（2026-12-25 回灌批）：`app-swipe-tabs` 与 `app-hud-page` 的 `swipe` prop 共用的手势判定。
- `utils/text.js` 的 `avatarText`（2026-12-25 回灌批，**追加**不覆盖）：`app-avatar` 回退首字。
- `config/app.js` 的 `BRAND_LOGO_IMAGE`（2026-12-25 回灌批）：`app-navbar` 品牌 Logo 图档，空/失败回退 `BRAND_LOGO_TEXT` 字标。

## 7. 骨架模板

```vue
<!--
  app-thing —— 一句话说明（UI Kit，可移植）。

  为什么收成组件：一段页面里反复出现的结构 + 分散的隐性口径。

  props：name 图标/文字…；size 尺寸档；disabled 禁用
  events：tap 点击；change 选择变化
  依赖：无（图标走 app-icon）
  用法：
    <app-thing :size="'md'" @tap="onTap">内容</app-thing>
-->
<template>
  <view class="app-thing" :class="[`app-thing--${size}`, { 'app-thing--disabled': disabled }]" @click="onTap">
    <slot />
  </view>
</template>

<script setup>
const props = defineProps({
  size: { type: String, default: 'md' }, // sm | md | lg
  disabled: { type: Boolean, default: false }
});
const emit = defineEmits(['tap']);

function onTap(event) {
  if (props.disabled) return;
  emit('tap', event);
}
</script>

<style lang="scss" scoped>
.app-thing {
  // ---- 可移植配置：换项目只改这一段 ----
  --app-thing-color: #{$text-title};
  --app-thing-bg: #{$bg-card};
  --app-thing-radius: #{$rd-card};
  --app-thing-gap: #{$sp-2};
  // ------------------------------------
  display: flex;
  align-items: center;
  gap: var(--app-thing-gap);
  color: var(--app-thing-color);
  background: var(--app-thing-bg);
  border-radius: var(--app-thing-radius);
}

.app-thing--sm { /* … */ }
.app-thing--md { /* … */ }
.app-thing--lg { /* … */ }

.app-thing--disabled {
  opacity: 0.5;
  pointer-events: none;
}
</style>
```

> 小程序老内核对 flex `gap` 支持不稳时，用子元素外边距代替（本项目多数组件已如此）。