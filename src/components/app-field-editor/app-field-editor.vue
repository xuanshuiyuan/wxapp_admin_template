<!--
  app-field-editor —— 全屏字段编辑层壳（UI Kit，可移植，零业务依赖）。

  用于「表单行点击 → 全屏编辑 → 保存写回」的交互：
    布局：主色竖条标题 → 控件区 → 备注/规则 → md 按钮取消/保存（备注下方，避开微信右上角胶囊）。
  关闭时直接卸载，不做退场动画：原生 input/textarea 在容器淡出时容易文本卡住/闪一下。
    顶部控件区：默认插槽（页面 v-if 放对应控件）
    下方规则区：description 插槽 / description 文案，可滚动

  ⚠️ 键盘约定（真机踩过）：
  · 控件放在**顶部**，不整页上推；输入控件自己传 adjust-position=false；
  · 多行 textarea 限高 + 内部滚；
  · 入场动画结束后（250ms + 缓冲）才置 focusReady，页面把它传给文本控件聚焦；
    CSS 动画不带 fill-mode，结束后 transform 自动清空，避免 iOS 在 transform 容器里不弹键盘；
  · 组件**不 import useKeyboardOffset**，键盘让位由控件自身 / 页面处理。

  ⚠️ Android/App 返回键：onBackPress 是页面级钩子，组件无法直接注册。
     组件暴露 handleBack()（有打开则关闭并返回 true）；宿主页请：
       onBackPress(() => (editorRef.value?.handleBack?.() ? true : false))

  props：
    show            是否显示（v-model:show）
    title           标题
    description     规则文案（description 插槽优先）
    confirmText     保存/确认按钮文案（不传时：有 save →「保存」，无 save →「确认」；传了覆盖）
    cancelText      取消按钮文案（默认「取消」）
    confirmLoading  外部托管的保存中状态（与内部 saving 合并，禁用按钮并转圈）
    confirmDisabled 是否禁用确认/保存按钮（如隐藏时表单校验未通过；只禁用不转圈）
    save            可选保存函数 `() => Promise`；传了就是「保存」模式（内部 loading、成功后关闭并 emit confirm）；
                    不传就是「确认」模式（只 emit confirm，由页面校验/写回/关闭）
    autoFocus       是否在入场后聚焦（只对文本类有意义，页面自行决定传给哪个控件）
    value           可选草案值，经默认插槽透出（页面也可完全自管草稿）
    topInset        顶部状态栏高度（px）；宿主页传 platform.getLayout().statusBarHeight
    fill            长列表模式（默认 false）：控件区撑满剩余高度、取消/确认贴底；
                    短表单仍按 G-58「按钮紧跟控件下方」。fill 模式下 footer 槽不参与布局
    scrollable      可滚控制区模式（默认 false）：控件区使用内部 scroll-view 滚动；内容不足一屏时
                    备注/按钮紧跟内容下方（不贴屏幕底留空白），内容超高/键盘压缩时按剩余高度收缩滚动；
                    用于字段多到一屏放不下的表单编辑器（避免小屏/键盘遮挡）。
                    与 fill 同时传时 fill 优先；scrollable 模式下 footer 槽并入控制区滚动内容

  slots：
    default         顶部控件；作用域 { value, focusReady, shouldFocus }
    description     规则区（优先于 description 文案）
    footer          规则区底部附加内容

  events：
    update:show     关闭
    cancel          取消（同时会 update:show=false）
    confirm         确认/保存成功（无 save 时由页面校验/写回/关闭；有 save 时保存成功后发出）
    save-error      有 save 时保存失败（编辑层保持打开，页面负责提示）

  依赖：无（控件由页面通过插槽提供）

  用法：
    <app-field-editor
      ref="editorRef"
      v-model:show="visible"
      :title="title"
      :description="rule"
      :top-inset="statusBarHeight"
      :auto-focus="isText"
      @cancel="discard"
      @confirm="save"
    >
      <template #default="{ shouldFocus }">
        <app-field-text v-model="draft" :focus="shouldFocus" />
      </template>
    </app-field-editor>
-->
<template>
  <view
    v-if="show"
    class="app-field-editor"
    :class="{ 'app-field-editor--fill': fill, 'app-field-editor--scrollable': scrollable && !fill }"
    :style="{ paddingTop: `${topInset || 0}px` }"
  >
    <view class="app-field-editor__header" @touchmove.stop.prevent>
      <view class="app-field-editor__title-bar"></view>
      <text class="app-field-editor__title">{{ title }}</text>
    </view>

    <!-- 可滚控制区：长表单控件区吃满剩余高度、内部滚动；备注/按钮固定底部 -->
    <scroll-view v-if="scrollable && !fill" class="app-field-editor__scroll" scroll-y>
      <view class="app-field-editor__control">
        <slot :value="value" :focus-ready="focusReady" :should-focus="autoFocus && focusReady" />
        <slot name="footer" />
      </view>
    </scroll-view>

    <view v-else class="app-field-editor__control" :class="{ 'app-field-editor__control--fill': fill }">
      <!-- fill 时由本层提供与控件原内边距一致的定位壳：小程序 slot 包装层是静态的，
           app-field-options 的绝对定位会跳过它直接铺满这里 -->
      <view class="app-field-editor__fill-slot" :class="{ 'app-field-editor__fill-slot--on': fill }">
        <slot :value="value" :focus-ready="focusReady" :should-focus="autoFocus && focusReady" />
      </view>
    </view>

    <!-- 备注 / 规则在按钮上方 -->
    <view class="app-field-editor__desc-area">
      <!-- 不用「插槽 fallback」写法：小程序端 fallback 的 slot 判断会落到 WXML 的
           `$slots.*` 字面量上；改成纯 slot + v-if，编译器会转成可靠的 data 字段 -->
      <slot name="description" />
      <text v-if="!$slots.description && description" class="app-field-editor__desc">{{ description }}</text>
    </view>

    <!-- 取消/保存：md 按钮，放在备注下方；不放右上角，避免被微信胶囊挡住 -->
    <view class="app-field-editor__actions">
      <view class="app-field-editor__action-cell">
        <app-button
          variant="ghost"
          size="md"
          block
          :disabled="confirmLoading || saving"
          @tap="onCancel"
        >
          {{ cancelText }}
        </app-button>
      </view>
      <view class="app-field-editor__action-cell app-field-editor__action-cell--primary">
        <app-button
          variant="primary"
          size="md"
          block
          :loading="confirmLoading || saving"
          :disabled="confirmLoading || saving || confirmDisabled"
          @tap="onConfirm"
        >
          {{ confirmLabel }}
        </app-button>
      </view>
    </view>

    <!-- fill 模式：控件区已撑满剩余高度、按钮贴底，footer 槽不再参与布局；
         scrollable 模式 footer 已并入控制区滚动内容 -->
    <scroll-view v-if="!fill && !scrollable" class="app-field-editor__body" scroll-y>
      <slot name="footer" />
    </scroll-view>
  </view>
</template>

<script setup>
import { computed, onUnmounted, ref, watch } from 'vue';

const props = defineProps({
  show: { type: Boolean, default: false },
  title: { type: String, default: '' },
  description: { type: String, default: '' },
  // 不传时按「有 save 就保存、没有就确认」自动取文案；传了则覆盖
  confirmText: { type: String, default: '' },
  cancelText: { type: String, default: '取消' },
  confirmLoading: { type: Boolean, default: false },
  // 页面侧业务校验未通过时禁用确认按钮（如末级选级与当前等级相同）；不触发 loading
  confirmDisabled: { type: Boolean, default: false },
  // 可选的保存函数：传了就是「保存」（内部 loading、成功后关闭并 emit confirm）；
  // 不传就是「确认」（只 emit confirm，由页面决定校验/写回/关闭）
  save: { type: Function, default: null },
  autoFocus: { type: Boolean, default: false },
  value: { type: null, default: '' },
  topInset: { type: Number, default: 0 },
  // 长列表选择器：控件区吃满剩余高度，操作按钮贴底（短表单保持「紧跟控件下方」）
  fill: { type: Boolean, default: false },
  // 可滚控制区：字段多的表单用内部 scroll-view 滚动，备注/按钮固定底部（与 fill 同传时 fill 优先）
  scrollable: { type: Boolean, default: false }
});

const emit = defineEmits(['update:show', 'cancel', 'confirm', 'save-error']);
const saving = ref(false);

const confirmLabel = computed(() => props.confirmText || (props.save ? '保存' : '确认'));

// 入场动画 250ms；多留 30ms 再聚焦，确保 transform 已清空、不和键盘抢帧。
// 退场不做动画：原生 input/textarea 在容器淡出时容易出现文本卡住/闪一下，直接关闭最稳。
const FOCUS_DELAY = 280;
const focusReady = ref(false);
let focusTimer = null;

const hasDom = typeof document !== 'undefined';

// H5 锁下层滚动；MP 由 fixed 全屏层覆盖，不需要 document。
// UI Kit 零 services 依赖，进不了 platform 的引用计数，故用「保存-恢复」式锁：
// 上锁时记下原 overflow，解锁时恢复原值而不是清成 ''——编辑层关闭时若全局
// modal/loading 仍持锁（overflow:hidden），不会把它们的锁顺带清掉。
// 反向（编辑层开着、别的浮层先解锁）仍可能清掉本层的锁：不透明全屏层挡住视觉，
// 影响仅限 H5 桌面滚轮，接受该限制（见 ui-kit.md 依赖例外说明）。
let scrollLocked = false;
let prevBodyOverflow = '';
let prevPageOverflow = '';

function lockScroll() {
  if (!hasDom || scrollLocked) return;
  scrollLocked = true;
  const pageBody = document.querySelector('uni-page-body');
  prevBodyOverflow = document.body.style.overflow;
  prevPageOverflow = pageBody ? pageBody.style.overflow : '';
  document.body.style.overflow = 'hidden';
  if (pageBody) pageBody.style.overflow = 'hidden';
}

function unlockScroll() {
  if (!hasDom || !scrollLocked) return;
  scrollLocked = false;
  document.body.style.overflow = prevBodyOverflow;
  const pageBody = document.querySelector('uni-page-body');
  if (pageBody) pageBody.style.overflow = prevPageOverflow;
}

function clearFocusTimer() {
  if (focusTimer) {
    clearTimeout(focusTimer);
    focusTimer = null;
  }
}

watch(
  () => props.show,
  show => {
    clearFocusTimer();
    if (!show) {
      focusReady.value = false;
      unlockScroll();
      return;
    }
    lockScroll();
    focusReady.value = false;
    focusTimer = setTimeout(() => {
      focusReady.value = true;
      focusTimer = null;
    }, FOCUS_DELAY);
  },
  { immediate: true }
);

onUnmounted(() => {
  clearFocusTimer();
  unlockScroll();
});

function onCancel() {
  if (props.confirmLoading || saving.value) return;
  emit('cancel');
  emit('update:show', false);
}

async function onConfirm() {
  if (props.confirmLoading || saving.value || props.confirmDisabled) return;

  // 没有 save：纯「确认」模式，由页面校验 / 写回 / 关闭
  if (!props.save) {
    emit('confirm');
    return;
  }

  // 有 save：真正的「保存」模式，内部托管 loading 与关闭
  saving.value = true;
  try {
    await props.save();
    emit('confirm');
    emit('update:show', false);
  } catch (error) {
    emit('save-error', error);
  } finally {
    saving.value = false;
  }
}

// 供宿主页 onBackPress 调用：返回 true 表示已消费返回键
function handleBack() {
  if (!props.show) return false;
  // 保存中不允许返回键把编辑层关掉
  if (props.confirmLoading || saving.value) return true;
  onCancel();
  return true;
}

defineExpose({ handleBack });
</script>

<style lang="scss" scoped>
.app-field-editor {
  // ---- 可移植配置：换项目只改这一段 ----
  --app-field-editor-z: #{$z-editor};
  --app-field-editor-bg: #{$bg-page};
  --app-field-editor-bar-bg: #{$bg-card};
  --app-field-editor-bar-border: #{$divider-color};
  --app-field-editor-title-color: #{$text-title};
  --app-field-editor-title-bar-start: #{$color-primary};
  --app-field-editor-title-bar-end: #{$color-primary-dark};
  --app-field-editor-desc-color: #{$text-sub};
  // ------------------------------------
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  z-index: var(--app-field-editor-z);
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  background-color: var(--app-field-editor-bg);
  /* 入场：opacity + 上移；不带 fill-mode，动画结束后 transform 自动回到 none */
  animation: app-field-editor-in $duration-base $ease-standard;
}

@keyframes app-field-editor-in {
  from {
    opacity: 0;
    transform: translateY(24rpx);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}


/* ---------------- 标题 ---------------- */

.app-field-editor__header {
  display: flex;
  align-items: center;
  flex-shrink: 0;
  padding: $sp-3 $page-padding;
  background-color: var(--app-field-editor-bar-bg);
  border-bottom: 1rpx solid var(--app-field-editor-bar-border);
}

/* 主色竖条：与 app-section / card__title 同一语言 */
.app-field-editor__title-bar {
  width: 6rpx;
  height: 32rpx;
  flex-shrink: 0;
  margin-right: 12rpx;
  border-radius: $rd-pill;
  background: linear-gradient(
    180deg,
    var(--app-field-editor-title-bar-start),
    var(--app-field-editor-title-bar-end)
  );
}

.app-field-editor__title {
  flex: 1;
  min-width: 0;
  font-size: $fs-label;
  font-weight: $fw-semibold;
  color: var(--app-field-editor-title-color);
  line-height: 1.3;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.app-field-editor__control {
  flex-shrink: 0;
  padding: $sp-4 $page-padding;
  background-color: $bg-card;
}

/* 可滚控制区：内容不足一屏时按内容高度收紧（取消/保存紧跟内容下方，不贴屏幕底部留大空白）；
   内容超高或键盘压缩视口时再按剩余高度收缩并在内部滚动 */
.app-field-editor__scroll {
  flex: 0 1 auto;
  min-height: 0;
  width: 100%;
  background-color: $bg-card;
}

/* 长列表：控件区吃满剩余高度，按钮自然落到页面底部。
   控件内容用绝对定位铺满（见 app-field-options --fill）：小程序 slot 会在控件与
   宿主之间插一层无 class 的 view，flex 链路过不去，列表会被撑高后裁掉、无法滚动。 */
.app-field-editor__control--fill {
  /* 只提供定位上下文；插槽里的长列表壳用绝对定位铺满 */
  position: relative;
  flex: 1;
  min-height: 0;
  overflow: hidden;
}

/* 长列表填充槽：按控件原 padding 收缩到内容区，再让 app-field-options 绝对铺满 */
.app-field-editor__fill-slot--on {
  position: absolute;
  top: $sp-4;
  right: $page-padding;
  bottom: $sp-4;
  left: $page-padding;
  min-height: 0;
}

/* 贴底操作区补安全区，避免被 iPhone home 指示条压住（先写无 env 回退，兼容小程序） */
.app-field-editor--fill .app-field-editor__actions,
.app-field-editor--scrollable .app-field-editor__actions {
  padding-bottom: $sp-3;
  padding-bottom: calc(#{$sp-3} + #{$safe-bottom});
}

/* 备注 / 规则：在操作按钮上方 */
.app-field-editor__desc-area {
  flex-shrink: 0;
  padding: 0 $page-padding $sp-2;
  background-color: $bg-card;
}

/* 取消/保存：md 按钮，放在备注下方 */
.app-field-editor__actions {
  display: flex;
  flex-shrink: 0;
  padding: $sp-3 $page-padding;
  background-color: $bg-card;
  border-top: 1rpx solid var(--app-field-editor-bar-border);
}

.app-field-editor__action-cell {
  flex: 1;
  min-width: 0;
}

.app-field-editor__action-cell + .app-field-editor__action-cell {
  margin-left: $sp-2;
}

.app-field-editor__action-cell--primary {
  flex: 1.4;
}

.app-field-editor__body {
  flex: 1;
  min-height: 0;
  box-sizing: border-box;
  padding: $sp-3 $page-padding;
  padding-bottom: $sp-6;
  padding-bottom: calc(#{$sp-6} + #{$safe-bottom});
}

.app-field-editor__desc {
  display: block;
  font-size: $fs-caption;
  line-height: 1.6;
  color: var(--app-field-editor-desc-color);
}
</style>