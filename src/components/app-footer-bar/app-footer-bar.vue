<!--
  app-footer-bar —— 底部操作栏（UI Kit，可移植）。

  固定贴底 + 顶部发丝阴影 + 底部安全区，内容由默认插槽决定（通常放 app-button）。
  安全区用 theme.scss 的 $safe-bottom，页面不要再手写 env(safe-area-inset-bottom)。

  props：
    fixed     是否固定贴底（默认 true）；false = 跟随文档流
    safeArea  是否垫底部安全区（默认 true）

  events：无
  依赖：无

  用法：
    <app-footer-bar>
      <app-button variant="primary" block @tap="submit">保存</app-button>
    </app-footer-bar>
-->
<template>
  <view
    class="app-footer-bar"
    :class="{ 'app-footer-bar--static': !fixed, 'app-footer-bar--no-safe': !safeArea }"
  >
    <slot />
  </view>
</template>

<script setup>
defineProps({
  fixed: { type: Boolean, default: true },
  safeArea: { type: Boolean, default: true }
});
</script>

<style lang="scss" scoped>
.app-footer-bar {
  // ---- 可移植配置：换项目只改这一段 ----
  --app-footer-bg: #{$bg-card};
  --app-footer-padding-x: #{$page-padding};
  --app-footer-padding-y: #{$sp-3};
  --app-footer-gap: #{$bottom-bar-gap};
  --app-footer-shadow: #{$shadow-bottom-bar};
  // ------------------------------------
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: $z-bottom-bar;
  display: flex;
  align-items: center;
  box-sizing: border-box;
  padding: var(--app-footer-padding-y) var(--app-footer-padding-x);
  /* 两行写法缺一不可：纯 rpx 回退在前，再叠安全区（小程序兼容） */
  padding-bottom: var(--app-footer-gap);
  padding-bottom: calc(var(--app-footer-gap) + #{$safe-bottom});
  background-color: var(--app-footer-bg);
  box-shadow: var(--app-footer-shadow);
}

.app-footer-bar--static {
  position: static;
}

.app-footer-bar--no-safe {
  padding-bottom: var(--app-footer-gap);
}
</style>