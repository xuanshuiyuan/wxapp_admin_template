<!--
  项目级组件（App Shell）：依赖本项目的 route / platform，不追求跨项目移植。
  自绘底部导航（easycom 自动注册：<app-tabbar current="home" :items="tabs" />）。

  为什么不用原生 tabBar：
  · 设计稿要求中间「AI」是凸起的 FAB，原生 tabBar 做不到；
  · MP / H5 渲染同一套视觉，端差异只收在 services/platform 的 isMP。

  ★ 与 C 端旧版的区别：**不再硬编码 5 个业务 tab**。
     本模板没有内置 tabBar 结构，items 由页面 / app-hud-page 的 tab-items 传入：
       [{ key, label, icon, page, ai? }]
     - key    当前页标识，与 `current` 比对做高亮；
     - page   目标页路径（必须是 pages.json 的 tabBar 页，切换走 route.tab → uni.switchTab）；
     - ai     true = 中间凸起 FAB（文字标 AI，不占 icon）。
     复制到新项目时只传自己的 items，组件本身不改。

  ⚠️ pages.json 若启用自定义 tabBar：微信端 tabBar.custom = true；H5 / App 的原生 tabBar
     会渲染，onMounted 里 uni.hideTabBar() 收掉，由本组件接管。
-->
<template>
	<view v-if="items.length" class="app-tabbar">
		<view
			v-for="item in items"
			:key="item.key"
			class="app-tabbar__item"
			:class="{ 'app-tabbar__item--on': item.key === current, 'app-tabbar__item--ai': item.ai }"
			hover-class="app-tabbar__item--hover"
			@click="onPick(item)"
		>
			<!-- 中间 AI：凸起 FAB。用文字而不是图标，避免和技能卡的语义重复 -->
			<view v-if="item.ai" class="app-tabbar__fab">
				<text class="app-tabbar__fab-text">AI</text>
			</view>
			<app-icon
				v-else
				:name="item.icon"
				:color="item.key === current ? theme.success : theme.textMuted"
				size="21"
			/>
			<text
				class="app-tabbar__label"
				:class="{ 'app-tabbar__label--ai': item.ai, 'app-tabbar__label--on': item.key === current }"
			>
				{{ item.label }}
			</text>
		</view>
	</view>
</template>

<script setup>
import { onMounted } from 'vue';
import { theme } from '@/config/theme';
import { isMP } from '@/services/platform';
import { route } from '@/services/route';

const props = defineProps({
	// 当前页 key（与 items[].key 比对，只负责高亮，不决定路由）
	current: { type: String, default: '' },
	// [{ key, label, icon, page, ai? }]
	items: { type: Array, default: () => [] }
});

onMounted(() => {
	// H5 / App 的 uni 原生 tabBar 会自己渲染一条（不含 FAB），交给本组件后就收掉；
	// 微信端若 pages.json 已开 custom，原生栏不渲染，不需要也不应该再调 hideTabBar。
	if (!isMP) {
		uni.hideTabBar({ animation: false, fail: () => {} });
	}
});

function onPick(item) {
	// 点当前 tab 不重复切换（switchTab 会重置页面滚动）
	if (item.key === props.current) return;
	if (!item.page) return;
	route.tab(item.page);
}
</script>

<style lang="scss" scoped>
.app-tabbar {
	position: fixed;
	left: 0;
	right: 0;
	bottom: 0;
	z-index: $z-bottom-bar;
	display: flex;
	align-items: center;
	box-sizing: border-box;
	/* 两行写法缺一不可：纯 rpx 回退在前，再叠安全区 */
	padding-bottom: 0;
	padding-bottom: $safe-bottom;
	background-color: $bg-card;
	border-top: 1rpx solid $divider-color;
	box-shadow: $shadow-bottom-bar;
}

.app-tabbar__item {
	position: relative;
	flex: 1;
	/* 高度与 FAB 上凸由 app-hud-page 的 --tabbar-height/--tabbar-fab-rise 统一提供，
	   独立使用时回落 112/34 */
	height: var(--tabbar-height, 112rpx);
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
}

.app-tabbar__item--hover {
	opacity: 0.78;
}

.app-tabbar__label {
	margin-top: 6rpx;
	font-size: 20rpx;
	line-height: 1;
	color: $text-muted;
}

.app-tabbar__item--on .app-tabbar__label {
	color: $color-success;
	font-weight: $fw-semibold;
}

/* 中间 AI：FAB 凸出栏顶，标签下移到 FAB 下方 */
.app-tabbar__item--ai {
	overflow: visible;
}

.app-tabbar__label--ai {
	margin-top: 56rpx;
}

.app-tabbar__fab {
	position: absolute;
	top: calc(0rpx - var(--tabbar-fab-rise, 34rpx));
	width: 86rpx;
	height: 86rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	border-radius: $rd-tile;
	border: 6rpx solid $bg-card;
	background: linear-gradient(145deg, $color-secondary, $color-primary-deep);
	box-shadow: 0 12rpx 24rpx -10rpx rgba($color-primary, 0.72);
}

.app-tabbar__fab-text {
	font-size: 30rpx;
	font-weight: $fw-bold;
	letter-spacing: 1rpx;
	color: $text-inverse;
	line-height: 1;
}
</style>