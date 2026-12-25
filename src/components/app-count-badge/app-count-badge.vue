<!--
  app-count-badge —— 红圈数字角标（UI Kit，可移植）。

  收敛全项目「>99 → 99+、0 不渲染」的红圈规则：
  · 管理首页铃铛（overlay · sm）
  · 我的页管理入口行（内联 · md，count>0 时替代「管理员」文字徽章）
  · 全局自绘 tabbar 的 mine 徽标（overlay · sm）
  纯数字组件：不读 store、不发请求、不跳页；数字由调用方传入。

  props：
    count   数字（Number|String；非数字/≤0 不渲染）
    max     封顶值（默认 99，超过显示「99+」）
    overlay 覆盖态（绝对定位到宿主右上角；宿主需 position:relative）
    size    sm（30rpx，铃铛/tabbar）| md（34rpx，入口行）

  events / slots：无

  依赖：无

  用法：
    <view class="bell-icon"><app-icon name="bell" /><app-count-badge :count="5" overlay size="sm" /></view>
    <app-count-badge :count="3" />
-->
<template>
	<view
		v-if="visible"
		class="app-count-badge"
		:class="[`app-count-badge--${size}`, { 'app-count-badge--overlay': overlay }]"
	>
		<text class="app-count-badge__text">{{ text }}</text>
	</view>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
	// Number|String；非数字或 <= 0 一律不渲染（fail-closed，不编数字）
	count: { type: [Number, String], default: 0 },
	// 封顶值：count > max 显示「max+」
	max: { type: Number, default: 99 },
	// 覆盖态：绝对定位到宿主右上角，宿主需 position:relative
	overlay: { type: Boolean, default: false },
	// sm（30rpx）| md（34rpx）
	size: { type: String, default: 'md' }
});

const num = computed(() => Number(props.count));

const visible = computed(() => Number.isFinite(num.value) && num.value > 0);

const text = computed(() => {
	const value = Math.floor(num.value);
	return value > props.max ? `${props.max}+` : String(value);
});
</script>

<style lang="scss" scoped>
.app-count-badge {
	// ---- 可移植配置：换项目只改这一段 ----
	--app-count-badge-bg: #{$color-danger};
	--app-count-badge-color: #{$text-inverse};
	--app-count-badge-height: 34rpx;
	--app-count-badge-min-width: 34rpx;
	--app-count-badge-font-size: 20rpx;
	--app-count-badge-padding-x: 8rpx;
	// ------------------------------------
	/* ring 与 overlay 偏移不在此声明默认值：父级要通过同名变量覆写（选中页签 / 铃铛 / tabbar
	   各自微调），若在根上声明会覆盖继承值，调用方就改不动了 —— 默认值写在 var() 的 fallback 里。 */
	display: inline-flex;
	align-items: center;
	justify-content: center;
	box-sizing: border-box;
	height: var(--app-count-badge-height);
	min-width: var(--app-count-badge-min-width);
	padding: 0 var(--app-count-badge-padding-x);
	border-radius: $rd-pill;
	background-color: var(--app-count-badge-bg);
	color: var(--app-count-badge-color);
	line-height: 1;
	white-space: nowrap;
	pointer-events: none;
	/* 白描边用外阴影（不占尺寸）；选中页签 / 深底宿主可用变量改成同底色 */
	box-shadow: 0 0 0 2rpx var(--app-count-badge-ring, #{$bg-card});
}

.app-count-badge__text {
	font-size: var(--app-count-badge-font-size);
	font-weight: $fw-bold;
	line-height: 1;
}

/* ---------------- 尺寸 ---------------- */

.app-count-badge--sm {
	--app-count-badge-height: 30rpx;
	--app-count-badge-min-width: 30rpx;
	--app-count-badge-font-size: 18rpx;
	--app-count-badge-padding-x: 8rpx;
}

.app-count-badge--md {
	--app-count-badge-height: 34rpx;
	--app-count-badge-min-width: 34rpx;
	--app-count-badge-font-size: 20rpx;
	--app-count-badge-padding-x: 8rpx;
}

/* ---------------- 覆盖态：贴宿主右上角（不拦点击） ---------------- */

.app-count-badge--overlay {
	position: absolute;
	top: 0;
	right: 0;
	transform: translate(
		var(--app-count-badge-overlay-x, 42%),
		var(--app-count-badge-overlay-y, -38%)
	);
	z-index: 1;
}
</style>