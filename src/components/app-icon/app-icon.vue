<!--
  app-icon —— 图标适配层（UI Kit，可移植）。

  **这是 UI Kit 里唯一允许直接依赖 uview-plus 的组件。**
  其它组件/页面统一通过 <app-icon> 出图标：换项目或换图标库时只改这一处，
  不用在几十个页面里搜 u-icon。

  props：
    name   图标名（取值同 uview-plus 图标集）
    size   字号：数字按 px（与 uview 一致），也可传 '24rpx'
    color  颜色：默认 inherit，跟随父级 CSS color；显式传色接受任意 CSS 颜色/变量
    top    垂直微调（px / rpx），用于与中文行盒光学对齐
    bold   是否粗体

  events：无
  依赖：uview-plus 的 u-icon（仅此一处）

  用法：
    <app-icon name="search" :size="18" color="#6B8A7F" />
    <view class="icon-wrap"><app-icon name="mic" /></view>  <!-- .icon-wrap { color: ... } -->
-->
<template>
  <u-icon :name="name" :size="size" :color="color" :top="top" :bold="bold" @click="onClick" />
</template>

<script setup>
defineProps({
  name: { type: String, required: true },
  // 数字按 px；字符串可带单位（如 '24rpx'）
  size: { type: [String, Number], default: 18 },
  // 默认 inherit：u-icon 只把 color 写进 style.color，inherit 会从宿主继承
  color: { type: String, default: 'inherit' },
  top: { type: [String, Number], default: 0 },
  bold: { type: Boolean, default: false }
});

// 显式转发点击：页面/组件绑 @click 时不依赖 attrs 穿透到「组件根又是组件」的边界
const emit = defineEmits(['click']);

function onClick(index, event) {
  emit('click', event);
}
</script>