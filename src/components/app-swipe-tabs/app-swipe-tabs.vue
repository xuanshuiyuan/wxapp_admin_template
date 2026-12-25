<!--
  app-swipe-tabs —— 左右滑动切换页签（UI Kit，可移植）。

  只做手势识别，不绘制页签、不滑动内容：包裹内容区，横向滑动时按 keys 顺序
  发 update:modelValue / change；页签栏仍用 app-seg-tabs，两者共享同一个 v-model。
  纵向滑动 / 点击正常穿透，不 preventDefault，不拦截页面滚动。

  props：
    keys        当前上下文的页签 key 顺序（与 app-seg-tabs 的 items.value 一致）
    modelValue  当前页签 key
    disabled    禁止滑动（无权限 / 只有一页）
    threshold   横向触发阈值（px，默认 60）
  events：
    update:modelValue / change（只在切到新页签时发；首尾边界不重复发）

  用法：
    <app-seg-tabs v-model="tab" variant="pill" :items="tabItems" @change="reload" />
    <app-swipe-tabs v-model="tab" :keys="[TAB_ALL, TAB_UNREAD]" @change="reload">
      ...当前页签的内容...
    </app-swipe-tabs>
-->
<template>
	<view
		class="app-swipe-tabs"
		@touchstart="onTouchStart"
		@touchend="onTouchEnd"
		@touchcancel="onTouchCancel"
	>
		<slot />
	</view>
</template>

<script setup>
import { useSwipeTabs } from '@/composables/useSwipeTabs';

const props = defineProps({
	// 页签 key 顺序：必须与页签栏 items 的 value 一一对应
	keys: { type: Array, default: () => [] },
	modelValue: { type: [String, Number], default: '' },
	// 无权限 / 单页签时整段手势失效，不影响内容点击
	disabled: { type: Boolean, default: false },
	// 横向位移阈值（px）：太短视为误触
	threshold: { type: Number, default: 60 }
})
const emit = defineEmits(['update:modelValue', 'change'])

// 手势判定与页面级（app-hud-page swipe）共用同一份 composable
const { onTouchStart, onTouchEnd, onTouchCancel } = useSwipeTabs({
	current: () => props.modelValue,
	keys: () => props.keys,
	disabled: () => props.disabled,
	threshold: props.threshold,
	onChange: next => {
		emit('update:modelValue', next);
		emit('change', next);
	}
});
</script>

<style lang="scss" scoped>
/* 手势容器不绘制视觉：块级铺满内容宽度，内部布局由页面负责 */
.app-swipe-tabs {
	display: block;
}
</style>