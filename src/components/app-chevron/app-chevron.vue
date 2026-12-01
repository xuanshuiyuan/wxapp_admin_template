<!--
  app-chevron —— 行内箭头（UI Kit，可移植）。

  收敛项目里三套手写「›」：scaffold 的 .arrow-link__arrow、我的菜单行 .mine__arrow（已由 app-list-row 接管）、
  表单行的 .frow__arrow。三处字号/颜色不同，但**光学校准相同**：
  「›」墨迹比中文行盒中心低约 1px，需要上提；「▾」约 1px；拉丁大写 A-Z 旁不上提。
  这些常量只在组件顶部变量里维护一处，页面不再各写一行 top。

  props：
    direction  right（默认，›）| down（▾）
    size       字号：留空 = 继承父级；数字按 rpx，字符串可带单位
    color      颜色：默认 inherit
    latin      拉丁文本旁（A-Z 等），墨迹中心不同，取消上提

  events：无
  依赖：无（纯文本字形，不依赖 uview）

  用法：
    <view class="arrow-link"><text>全部</text><app-chevron /></view>
    <app-chevron direction="down" />
    <app-chevron class="menu__arrow" />  <!-- 版式（margin-left:auto 等）留在宿主类 -->
-->
<template>
  <text
    class="app-chevron"
    :class="[`app-chevron--${direction}`, latin && 'app-chevron--latin']"
    :style="style"
  >{{ direction === 'down' ? '▾' : '›' }}</text>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  direction: { type: String, default: 'right' }, // right | down
  // 留空 = 继承父级字号
  size: { type: [String, Number], default: '' },
  color: { type: String, default: 'inherit' },
  latin: { type: Boolean, default: false }
});

const style = computed(() => {
  const s = {};
  if (props.size !== '' && props.size !== null) {
    s.fontSize = typeof props.size === 'number' ? `${props.size}rpx` : props.size;
  }
  if (props.color && props.color !== 'inherit') s.color = props.color;
  return s;
});
</script>

<style lang="scss" scoped>
.app-chevron {
  // ---- 可移植配置（光学校准常量）----
  --app-chevron-top-right: -2rpx;
  --app-chevron-top-down: -1rpx;
  --app-chevron-top-latin: 0;
  --app-chevron-gap: 4rpx; // 与前面文字的最小间距
  // ------------------------------------
  display: inline-block;
  position: relative;
  top: var(--app-chevron-top-right);
  margin-left: var(--app-chevron-gap);
  font-size: inherit;
  line-height: 1;
  color: inherit;
}

.app-chevron--down {
  top: var(--app-chevron-top-down);
}

/* 拉丁大写（A-Z）墨迹中心比中文低，箭头不再上提 */
.app-chevron--latin {
  top: var(--app-chevron-top-latin);
}
</style>