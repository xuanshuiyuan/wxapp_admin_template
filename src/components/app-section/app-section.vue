<!--
  app-section —— 区块标题行（UI Kit，可移植）。

  对应 scaffold 的 .sect：主色竖条 + 标题 + 右侧操作（文字 + 箭头）。
  页面里分组标题不再各写一遍「竖条 / 箭头 / 上提 2rpx」。

  props：
    title       标题
    aside       右侧操作文字（如「全部」「筛选」）
    arrow       右侧是否出箭头（›）
    asideLatin  aside 是拉丁大写（A-Z）时传，箭头不做上提校准

  slots：
    aside       自定义右侧操作（传了就顶掉 aside + arrow 的默认组合）

  events：
    aside       点击右侧操作区

  依赖：app-chevron（同批 UI Kit）

  用法：
    <app-section title="本周高频故障" aside="全部" arrow @aside="goCases" />
    <app-section title="选择品牌" aside="A-Z" aside-latin arrow @aside="openBrands" />
    <app-section title="已选筛选" arrow @aside="openFilter">
      <template #aside><text>筛选</text></template>
    </app-section>
-->
<template>
  <view class="app-section">
    <text class="app-section__title">{{ title }}</text>
    <view
      v-if="aside || arrow || $slots.aside"
      class="app-section__aside"
      :hover-class="arrow || $slots.aside ? 'app-section__aside--hover' : 'none'"
      @click="onAside"
    >
      <!-- 不用「插槽 fallback」写法：小程序端 fallback 的 slot 判断会落到 WXML 的
           `$slots.*` 字面量上，换用 v-if 判断 + 纯 slot，编译器会把它变成可靠的 data 字段 -->
      <slot name="aside" />
      <template v-if="!$slots.aside">
        <text v-if="aside" class="app-section__aside-text">{{ aside }}</text>
        <app-chevron v-if="arrow" :latin="asideLatin" />
      </template>
    </view>
  </view>
</template>

<script setup>
import { useSlots } from 'vue';

const props = defineProps({
  title: { type: String, default: '' },
  aside: { type: String, default: '' },
  arrow: { type: Boolean, default: false },
  asideLatin: { type: Boolean, default: false }
});

const emit = defineEmits(['aside']);
const slots = useSlots();

function onAside(event) {
  // 只有可点档（带箭头或自定义操作插槽）才发事件，纯文字 aside 不制造空事件
  if (!props.arrow && !slots.aside) return;
  emit('aside', event);
}
</script>

<style lang="scss" scoped>
.app-section {
  // ---- 可移植配置：换项目只改这一段 ----
  --app-section-title-color: #{$text-title};
  --app-section-bar-start: #{$color-primary};
  --app-section-bar-end: #{$color-primary-dark};
  --app-section-aside-color: #{$text-sub};
  --app-section-margin-top: #{$sp-5};
  --app-section-margin-bottom: #{$sp-2};
  --app-section-title-size: #{$fs-body};
  --app-section-aside-size: #{$fs-caption};
  // ------------------------------------
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: var(--app-section-margin-top) 0 var(--app-section-margin-bottom);
}

.app-section__title {
  position: relative;
  padding-left: $sp-2;
  font-size: var(--app-section-title-size);
  font-weight: $fw-semibold;
  color: var(--app-section-title-color);
  line-height: 1.2;
}

/* 主色竖条：与 .card__title 同一语言、放大一档 */
.app-section__title::before {
  content: '';
  position: absolute;
  left: 0;
  top: 2rpx;
  bottom: 2rpx;
  width: 6rpx;
  border-radius: $rd-pill;
  background: linear-gradient(180deg, var(--app-section-bar-start), var(--app-section-bar-end));
}

.app-section__aside {
  display: inline-flex;
  align-items: center;
  font-size: var(--app-section-aside-size);
  color: var(--app-section-aside-color);
}

.app-section__aside--hover {
  opacity: 0.7;
}

.app-section__aside-text {
  line-height: 1;
}
</style>