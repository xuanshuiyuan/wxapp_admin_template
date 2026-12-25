<!--
  app-broom —— 扫帚图标（UI Kit，可移植）。

  用于「清空 / 全部已读」这类清扫语义的动作图标。uview 图标集没有扫帚，
  这里用纯 CSS 拼（把手 + 横杆 + 5 根刷毛），颜色走 currentColor，跟随宿主文字色，
  不依赖图标字体，换肤/禁用态自动跟色。

  props：无（固定 36rpx 视觉尺寸，与 app-icon 默认 18px 图标同档）
  events / slots：无
  依赖：无

  用法：
    <app-icon-button size="sm" variant="plain" @tap="clearAll"><app-broom /></app-icon-button>
-->
<template>
	<view class="app-broom">
		<view class="app-broom__handle"></view>
		<view class="app-broom__head"></view>
		<view class="app-broom__bristles">
			<view v-for="n in 5" :key="n" class="app-broom__bristle"></view>
		</view>
	</view>
</template>

<script setup>
// 纯视觉组件：无 props / events / 依赖
</script>

<style lang="scss" scoped>
.app-broom {
	// ---- 可移植配置：换项目只改这一段 ----
	--app-broom-size: 36rpx;
	--app-broom-color: currentColor;
	// ------------------------------------
	position: relative;
	width: var(--app-broom-size);
	height: var(--app-broom-size);
	color: var(--app-broom-color);
}

/* 把手：顶部居中的短竖线 */
.app-broom__handle {
	position: absolute;
	left: 50%;
	top: 1rpx;
	width: 5rpx;
	height: 15rpx;
	margin-left: -2.5rpx;
	border-radius: 3rpx;
	background-color: currentColor;
}

/* 横杆：把手与刷毛之间的连接 */
.app-broom__head {
	position: absolute;
	left: 50%;
	top: 15rpx;
	width: 28rpx;
	height: 5rpx;
	margin-left: -14rpx;
	border-radius: 3rpx;
	background-color: currentColor;
}

/* 刷毛：5 根竖线，两端略微外张 */
.app-broom__bristles {
	position: absolute;
	left: 50%;
	top: 21rpx;
	display: flex;
	justify-content: space-between;
	width: 26rpx;
	height: 12rpx;
	margin-left: -13rpx;
}

.app-broom__bristle {
	width: 3rpx;
	height: 12rpx;
	border-radius: 2rpx;
	background-color: currentColor;
}

.app-broom__bristle:first-child {
	transform: rotate(-8deg);
}

.app-broom__bristle:last-child {
	transform: rotate(8deg);
}
</style>