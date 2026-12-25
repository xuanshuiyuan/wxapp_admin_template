<!--
  app-progress-bar —— 细进度条（UI Kit，可移植）。

  为什么收成组件：权限规模条在角色列表、角色表单摘要、权限分配摘要三处出现，
  三处都要「底槽 + 主色渐变 + 安全百分比裁剪」，逐页手写必然漂移。

  props：
    value     当前值（数字）
    max       总量（数字，<=0 时按 0 处理，避免除零）
    size      条高档位：sm(8rpx) | md(10rpx) | lg(12rpx)
    tone      primary（默认，主色渐变）| muted（灰条，用于停用 / 只读）

  events：无
  依赖：无

  用法：
    <app-progress-bar :value="8" :max="13" size="sm" />
-->
<template>
	<view class="app-progress-bar" :class="[`app-progress-bar--${size}`, `app-progress-bar--${tone}`]">
		<view class="app-progress-bar__fill" :style="{ width: percent + '%' }"></view>
	</view>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
	value: { type: Number, default: 0 },
	max: { type: Number, default: 0 },
	size: { type: String, default: 'sm' }, // sm | md | lg
	tone: { type: String, default: 'primary' } // primary | muted
});

// 百分比在这里统一裁剪：负数 / 超上限 / 除零都在组件内兜掉，调用方只管传两个数
const percent = computed(() => {
	const max = Number(props.max) || 0;
	const value = Number(props.value) || 0;
	if (max <= 0 || value <= 0) return 0;
	return Math.max(0, Math.min(100, (value / max) * 100));
});
</script>

<style lang="scss" scoped>
.app-progress-bar {
	// ---- 可移植配置：换项目只改这一段 ----
	--app-progress-bar-track: #{$bg-fill-chip};
	--app-progress-bar-fill: linear-gradient(90deg, #{$color-primary}, #{$color-primary-dark});
	--app-progress-bar-radius: #{$rd-pill};
	// ------------------------------------
	width: 100%;
	overflow: hidden;
	border-radius: var(--app-progress-bar-radius);
	background-color: var(--app-progress-bar-track);
}

.app-progress-bar--sm {
	height: 8rpx;
}

.app-progress-bar--md {
	height: 10rpx;
}

.app-progress-bar--lg {
	height: 12rpx;
}

.app-progress-bar--muted {
	--app-progress-bar-fill: #{$text-disabled};
}

.app-progress-bar__fill {
	height: 100%;
	border-radius: var(--app-progress-bar-radius);
	background: var(--app-progress-bar-fill);
	// 宽度只随数据变化，不做过渡动画：滚动列表里动画会抖
}
</style>