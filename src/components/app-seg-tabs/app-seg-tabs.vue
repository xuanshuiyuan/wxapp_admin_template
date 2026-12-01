<!--
  app-seg-tabs —— 分段 Tab（UI Kit，可移植）。

  知识库「维修案例 / 培训课程」这类二/多分法切换的统一实现。
  R1 薄荷白定版：
  · 选中 = 主绿实底 + 白字 + 轻阴影
  · 未选中 = 白底 + 次要文字 + 浅描边
  ⚠️ 不要改成「白底绿字」——已与用户确认以 R1 原型 .lib-tabs .lt.on 为准。

  ⚠️ 样式在组件内用 scoped 声明：uni-app 默认给组件开 addGlobalClass，但为保证组件自带样式、
     不依赖 vendor 默认值，仍以 scoped 为准；scaffold 的 .seg-tabs 已在 T22 删除。

  props：
    items       [{ label, value }]，2~4 项
    modelValue  当前值
  events：
    update:modelValue / change（点当前项不发事件）

  依赖：无

  用法：
    <app-seg-tabs v-model="tab" :items="[{ label: '维修案例', value: 'case' }, { label: '培训课程', value: 'course' }]" @change="onTabChange" />
-->
<template>
	<view class="seg-tabs">
		<view
			v-for="item in items"
			:key="item.value"
			class="seg-tabs__item"
			:class="{ 'seg-tabs__item--on': item.value === modelValue }"
			:hover-class="item.value === modelValue ? 'none' : 'seg-tabs__item--hover'"
			@click="onPick(item.value)"
		>
			{{ item.label }}
		</view>
	</view>
</template>

<script setup>
const props = defineProps({
	// [{ label, value }]，2~4 项
	items: { type: Array, default: () => [] },
	modelValue: { type: [String, Number], default: '' }
})
const emit = defineEmits(['update:modelValue', 'change'])

function onPick(value) {
	// 点当前项不发事件，避免列表重复拉取
	if (value === props.modelValue) return
	emit('update:modelValue', value)
	emit('change', value)
}
</script>

<style lang="scss" scoped>
.seg-tabs {
	// ---- 可移植配置：换项目只改这一段 ----
	--seg-tabs-bg: #{$bg-card};
	--seg-tabs-border: #{$border-color};
	--seg-tabs-divider: #{$divider-color};
	--seg-tabs-color: #{$text-sub};
	--seg-tabs-on-bg: #{$color-primary-dark};
	--seg-tabs-on-border: #{$color-primary-dark};
	--seg-tabs-on-color: #{$text-inverse};
	--seg-tabs-radius: #{$rd-tab};
	--seg-tabs-gap: #{$sp-2};
	// ------------------------------------
	display: flex;
	align-items: center;
	padding-bottom: $sp-3;
	border-bottom: 1rpx solid var(--seg-tabs-divider);
}

/* 小程序老内核对 flex gap 支持不稳：用相邻兄弟外边距代替 */
.seg-tabs__item + .seg-tabs__item {
	margin-left: var(--seg-tabs-gap);
}

.seg-tabs__item {
	flex: 1;
	height: 64rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	box-sizing: border-box;
	border: 1rpx solid var(--seg-tabs-border);
	border-radius: var(--seg-tabs-radius);
	background-color: var(--seg-tabs-bg);
	color: var(--seg-tabs-color);
	font-size: $fs-body;
	font-weight: $fw-medium;
	line-height: 1;
}

.seg-tabs__item--on {
	background-color: var(--seg-tabs-on-bg);
	border-color: var(--seg-tabs-on-border);
	color: var(--seg-tabs-on-color);
	font-weight: $fw-semibold;
	box-shadow: $shadow-tab;
}

.seg-tabs__item--hover {
	opacity: 0.85;
}
</style>