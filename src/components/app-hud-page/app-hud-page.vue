<!--
  app-hud-page —— HUD 座舱页壳（项目级 App Shell，不追求跨项目移植）。

  收敛 5 个 tab 页重复的：
    app-navbar + app-modal + app-toast + app-loading
    + 可选 app-refresher + scroll-view.hud-page__scroll + app-tabbar

  ⚠️ 样式兜底：uni-app 默认给自定义组件开 addGlobalClass（全局 app.wxss 类通常能进组件），
     但本组件仍在内部用 scoped 重声明 .hud-page / .hud-page__scroll / .hud-page__body，
     作为防御性/高优先级兜底，不依赖 vendor 默认值变化。
     页面的 pageClass / rootStyle / bodyClass / bodyStyle 全部落在**内部节点**上，
     不落在组件宿主上（AI 页的键盘 padding 必须作用在内部 .hud-page 根）。

  props：
    title / brand / subtitle / showBack / backFallback   透传 app-navbar
    current       tab key；传了才渲染 app-tabbar
    tabItems      tabBar 条目 [{ key,label,icon,page,ai? }]（本模板无内置 tab 结构）
    pull          usePullRefresh() 返回对象（内部 unref 后接线；不传则不开下拉刷新）
    scrollY       是否纵向滚动（默认 true；仅内部滚动模式）
    pageScroll    页面级滚动模式（表单页用）：不套内部 scroll-view，页面自身滚动。
                  ⚠️ 键盘弹起时系统只会滚「页面」，内部 scroll-view 里的输入框在 iOS 上
                  会被顶起/遮住（2026-11-30 真机反馈），所以含输入框的表单页必须用本模式。
                  开启后内部自动挂 useKeyboardOffset({ mode:'spacer' })，body 底部垫出
                  --kb-height 可滚余量，页面不用再自己调 composable。
                  本模式下 pull / scrolltolower 不可用（下拉刷新与触底是 scroll-view 能力；
                  触底请用页面 onReachBottom）；与 keyboardAvoid 同传时 keyboardAvoid 优先。
    pageClass     追加到内部 .hud-page 根
    rootStyle     内部 .hud-page 根的内联样式（页面自定义；键盘让位由 keyboardAvoid 接管）
    bodyClass     追加到 .hud-page__body
    bodyStyle     追加到 .hud-page__body 的内联样式（小程序里类名跨不进组件，特例用这个）
    bodyTabbar    body 是否追加 --tabbar 底部让位（默认 true；AI 页 composer 常驻时传 false）
    keyboardAvoid 键盘让位（默认 false）：键盘弹起时整列收缩、fixed 槽贴键盘上沿。
                  开启后内部自动挂 useKeyboardOffset({ mode:'shrink' })，页面不用再传 rootStyle；
                  同时给 composer 注入收起 tabbar 让位的 CSS 变量（--app-chat-composer-bottom-gap）。
    loadingMask   全局 loading 是否压暗底层（默认 false；表单提交页传 true）
    swipe         左右滑动切页签手势对象（useSwipeTabs() 返回值）：绑根节点，
                  导航栏以下整页（含内容不足时的空白区）都能触发；未传全部 no-op
    manualBack    透传 app-navbar：为 true 时返回键不 route.back，改 emit('back') 交页面处理

  slots：
    default       滚动 body
    fixed         scroll-view 之后、tabbar 之前的常驻/固定内容（AI composer、筛选层）

  events：
    scrolltolower  透传 scroll-view 触底（cases 分页）
    back           manualBack=true 时顶栏返回键触发

  用法：
    <app-hud-page title="首页" brand subtitle="…" current="home" :pull="pull">
      ……body……
    </app-hud-page>
-->
<template>
  <view
    class="hud-page"
    :class="[pageClass, { 'hud-page--kbd': keyboardOpen, 'hud-page--page-scroll': pageScroll }]"
    :style="mergedRootStyle"
    @touchstart="onSwipe('onTouchStart', $event)"
    @touchend="onSwipe('onTouchEnd', $event)"
    @touchcancel="onSwipe('onTouchCancel', $event)"
  >
    <app-navbar
      :title="title"
      :brand="brand"
      :subtitle="subtitle"
      :show-back="showBack"
      :back-fallback="backFallback"
      :manual-back="manualBack"
      @back="onNavbarBack"
    />
    <app-modal />
    <app-toast />
    <app-loading :mask="loadingMask" />

    <app-refresher
      v-if="pull && !pageScroll"
      :show="pull.visible"
      :state="pull.state"
      :last-at="pull.lastAt"
      :offset="pull.offset"
    />

    <scroll-view
      v-if="!pageScroll"
      class="hud-page__scroll"
      enable-flex
      :scroll-y="scrollY"
      :scroll-into-view="kbdScrollIntoView"
      :scroll-with-animation="!!keyboard"
      :refresher-enabled="!!pull"
      refresher-default-style="none"
      refresher-background="transparent"
      :refresher-triggered="pull ? pull.refreshing : false"
      :refresher-threshold="pull ? pull.threshold : 0"
      @refresherpulling="onPulling"
      @refresherrefresh="onRefresh"
      @refresherrestore="onPullEnd"
      @refresherabort="onPullEnd"
      @scrolltolower="onScrollToLower"
      @touchstart="onTouchStart"
      @touchmove="onTouchMove"
    >
      <template #refresher>
        <view class="hud-page__refresher-slot"></view>
      </template>

      <view
        class="hud-page__body"
        :class="[{ 'hud-page__body--tabbar': current && bodyTabbar }, bodyClass]"
        :style="bodyStyle"
      >
        <slot />
      </view>
      <!-- 键盘弹起时的滚动锚点：scroll-into-view 把它顶到视口上沿 = 内容滚到底 -->
      <view id="hud-page-end" class="hud-page__end"></view>
    </scroll-view>

    <!-- 页面级滚动模式：body 直接交给页面滚（系统键盘上推只认「页面」）；
         底部余量 = 收尾 + --kb-height（spacer 写在根节点上，这里继承） -->
    <view
      v-else
      class="hud-page__body hud-page__body--page"
      :class="[{ 'hud-page__body--tabbar': current && bodyTabbar }, bodyClass]"
      :style="bodyStyle"
    >
      <slot />
    </view>

    <view class="hud-page__fixed">
      <slot name="fixed" />
    </view>

    <app-tabbar v-if="current" :current="current" :items="tabItems" />
  </view>
</template>

<script setup>
import { computed, getCurrentInstance, onMounted, onUnmounted, ref, unref, watch } from 'vue';
import { setRestHeight, useKeyboardOffset } from '@/composables/useKeyboardOffset';

const props = defineProps({
  title: { type: String, default: '' },
  brand: { type: Boolean, default: false },
  subtitle: { type: String, default: '' },
  showBack: { type: Boolean, default: false },
  backFallback: { type: String, default: '' },

  // tab key；传了才渲染 tabbar
  current: { type: String, default: '' },
  // tabBar 条目（传给 app-tabbar）；本模板没有内置 tab 结构，由页面显式给：
  // [{ key, label, icon, page, ai? }]
  tabItems: { type: Array, default: () => [] },

  // usePullRefresh() 的返回对象（值是 ref）
  pull: { type: Object, default: null },

  scrollY: { type: Boolean, default: true },

  // 页面级滚动（表单页）：不套内部 scroll-view，自动挂 spacer 键盘余量
  pageScroll: { type: Boolean, default: false },

  pageClass: { type: [String, Array, Object], default: '' },
  rootStyle: { type: [Object, String], default: null },
  bodyClass: { type: [String, Array, Object], default: '' },
  bodyStyle: { type: [Object, String], default: null },
  bodyTabbar: { type: Boolean, default: true },

  // 键盘让位：整列收缩 + fixed 槽贴键盘上沿（composer 类贴底输入区用）
  keyboardAvoid: { type: Boolean, default: false },

  // 全局 loading 是否压暗底层（表单提交这类「停下等你」场景传 true）
  loadingMask: { type: Boolean, default: false },

  // 左右滑动切页签：useSwipeTabs() 的返回值 { onTouchStart, onTouchEnd, onTouchCancel }
  swipe: { type: Object, default: null },

  // 手动返回：顶栏返回键不透传 route.back，改 emit('back') 交由页面处理
  manualBack: { type: Boolean, default: false }
});

const emit = defineEmits(['scrolltolower', 'back']);

function onNavbarBack(event) {
  emit('back', event);
}

// 左右滑动切页签：手势对象由页面传入（useSwipeTabs 的返回值），未传时全部 no-op。
// 绑在根节点上，导航栏以下整页（含内容不足时的空白区）都能触发。
function onSwipe(name, event) {
  const handler = props.swipe && props.swipe[name];
  if (typeof handler === 'function') handler(event);
}

// 键盘让位由页壳自己接管：页面只声明 keyboard-avoid，不再手搓 rootStyle / 监听。
// props 是静态用法（页面不会运行时开关），条件调用 composable 是安全的。
// lifecycle 必须传 component：onShow 之类的页面钩子在自定义组件里不会触发。
// keyboardAvoid（shrink）优先于 pageScroll（spacer）：两者同传时按锁死壳处理
const keyboard = props.keyboardAvoid
  ? useKeyboardOffset({ mode: 'shrink', lifecycle: 'component' })
  : props.pageScroll
    ? useKeyboardOffset({ mode: 'spacer', lifecycle: 'component' })
    : null;

// shrink 专属逻辑（量基准 / 滚动锚点）只在锁死壳模式跑；spacer 只写 --kb-height
const isShrink = !!keyboard && props.keyboardAvoid;

const keyboardOpen = computed(() => !!keyboard && keyboard.keyboardOpen.value);

// shrink 的基准 = 页壳键盘收起时的**真实渲染高度**（不是 windowHeight）：
// 自定义 tabBar / 自定义导航下 windowHeight 可能比 100vh 小一个 tabBar 高度，
// 拿它当基准会让页壳多缩一段（真机「第一次点输入框，输入框多跳一截」）。
// 只在键盘收起时量：键盘弹起时量到的是收缩后的高度，会把基准越量越小。
const instance = getCurrentInstance();
let measureTimer = null;

function measureRestHeight(delay) {
  if (!isShrink || !instance) return;
  if (measureTimer) clearTimeout(measureTimer);
  measureTimer = setTimeout(() => {
    measureTimer = null;
    if (keyboardOpen.value) return;
    uni.createSelectorQuery()
      .in(instance.proxy)
      .select('.hud-page')
      .boundingClientRect((rect) => {
        if (rect && rect.height > 0) setRestHeight(rect.height);
      })
      .exec();
  }, delay);
}

// 微信聊天式让位的另一半：壳缩短只把 composer 抬到键盘上沿，scroll-view 的
// 内容仍停在原滚动偏移（顶部锚定），下半屏正文看起来被键盘「盖住」。
// 键盘弹起后把内容滚到底部锚点，正文跟着 composer 一起上移；收起后清掉锚点，
// 内容留在当前位置（视口长高自动多露出下方内容，与微信聊天一致）。
const kbdScrollIntoView = ref('');
let kbdScrollTimer = null;

if (isShrink) {
  // 首帧后量一次；键盘收起后再量一次，兜住「先挂载后布局」拿到 0 的情况
  onMounted(() => measureRestHeight(50));
  watch(keyboardOpen, (open) => {
    if (kbdScrollTimer) clearTimeout(kbdScrollTimer);
    if (open) {
      // 等 100ms 高度过渡结束再滚：滚动目标按旧视口高度钳位的话，滚不到收缩后的新底部
      kbdScrollTimer = setTimeout(() => {
        kbdScrollTimer = null;
        kbdScrollIntoView.value = 'hud-page-end';
      }, 150);
    } else {
      kbdScrollIntoView.value = '';
      measureRestHeight(200); // 等 100ms 高度过渡结束
    }
  });
  onUnmounted(() => {
    if (kbdScrollTimer) clearTimeout(kbdScrollTimer);
    if (measureTimer) clearTimeout(measureTimer);
  });
}

// 页面显式传的 rootStyle 优先在前，键盘样式叠在后面；过渡挂在根节点上，
// 避免缓动只作用一半（composer 自己的 padding 也加了同款过渡）。
const mergedRootStyle = computed(() => {
  if (!keyboard) return props.rootStyle;
  // spacer（页面滚动模式）只写 --kb-height，不动高度，不需要高度过渡
  if (!isShrink) return [props.rootStyle, keyboard.style.value];
  return [
    props.rootStyle,
    { transition: 'height 100ms ease-out' },
    keyboard.style.value
  ];
});

// usePullRefresh 返回的是「对象套 ref」；这里统一 unref，模板里不再出现 ref 对象
const pull = computed(() => {
  const source = props.pull;
  if (!source) return null;
  return {
    visible: unref(source.visible),
    state: unref(source.pullState),
    lastAt: unref(source.lastRefreshAt),
    offset: unref(source.offset),
    refreshing: unref(source.refreshing),
    threshold: unref(source.threshold),
    onPulling: source.onPulling,
    onRefresh: source.onRefresh,
    onPullEnd: source.onPullEnd,
    onTouchStart: source.onTouchStart,
    onTouchMove: source.onTouchMove
  };
});

function callPull(name, event) {
  const p = pull.value;
  if (!p) return;
  const fn = p[name];
  if (typeof fn === 'function') fn(event);
}

function onPulling(event) {
  callPull('onPulling', event);
}

function onRefresh() {
  callPull('onRefresh');
}

function onPullEnd() {
  callPull('onPullEnd');
}

function onTouchStart(event) {
  callPull('onTouchStart', event);
}

function onTouchMove(event) {
  callPull('onTouchMove', event);
}

function onScrollToLower(event) {
  emit('scrolltolower', event);
}
</script>

<style lang="scss" scoped>
/*
  HUD 座舱页壳（与 scaffold.scss 同值）：
  防御性重复 —— uni-app 默认 addGlobalClass，全局类通常能进组件；
  这里仍用 scoped 重声明一份，避免依赖 vendor 默认值，优先级也更可控。
*/
.hud-page {
  /* tabbar 让位的唯一推导源（app-tabbar 与 app-chat-composer 都读这组变量）：
     tabbar 内容 112rpx + FAB 上凸 34rpx + 22rpx 呼吸 = 168rpx 贴底让位；
     body 再额外留 24rpx 收尾 = 192rpx。 */
  --tabbar-height: 112rpx;
  --tabbar-fab-rise: 34rpx;
  --tabbar-clearance: calc(var(--tabbar-height) + var(--tabbar-fab-rise) + 22rpx);

  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
  background:
    radial-gradient(120% 26% at 50% -4%, rgba($color-primary, 0.14), transparent 62%),
    linear-gradient(180deg, $bg-page 0%, $bg-fill-weak 60%, $bg-fill-weak 100%);
}

/* 页面级滚动模式（表单页）：页面自身滚动，系统键盘上推才有「页面」可滚 */
.hud-page--page-scroll {
  height: auto;
  min-height: 100vh;
  overflow: visible;
}

/* 页面滚动模式的 body：底部余量 = 收尾 + 键盘高度（--kb-height 由 spacer 写在根上） */
.hud-page__body--page {
  padding-bottom: calc(#{$sp-10} + var(--kb-height, 0px));
}

/* 键盘弹起：tabbar 已在键盘后面，fixed 槽里的 composer 不再给 tabbar 让位，
   直接贴键盘上沿。变量由 composer 读取（它自己不声明，只吃继承值）。 */
.hud-page--kbd {
  --app-chat-composer-bottom-gap: #{$sp-2};
}

/* fixed 槽的宿主包装：保证 slot 内容一定作为页壳的 flex 子项参与布局，
   页壳缩短时和 scroll-view 一起上移（slot 直挂时部分渲染情况不参与 flex）。 */
.hud-page__fixed {
  flex-shrink: 0;
}

.hud-page__scroll {
  flex: 1;
  min-height: 0;
}

.hud-page__body {
  padding: $sp-3 $page-padding calc(#{$sp-10} + var(--tab-overlay, 0px));
}

/* 5 Tab 页专用：底部让出 app-tabbar（--tabbar-clearance + 24rpx 收尾 + 安全区） */
.hud-page__body--tabbar {
  padding-bottom: 192rpx;
  padding-bottom: calc(var(--tabbar-clearance, 168rpx) + 24rpx + #{$safe-bottom});
}

/* 原生 refresher 槽位放空，视觉指示器由 app-refresher 浮层负责 */
.hud-page__refresher-slot {
  height: 0;
}

/* 键盘弹起时的底部滚动锚点：不占视觉高度，只供 scroll-into-view 定位内容末尾 */
.hud-page__end {
  height: 0;
}
</style>