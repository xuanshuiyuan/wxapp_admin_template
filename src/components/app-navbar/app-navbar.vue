<!--
  项目级组件（App Shell）：依赖本项目的 services / route / 页面壳约定，不追求跨项目移植。
  自绘顶栏（easycom 自动注册；原生导航栏做不了 HUD 语言，改自绘）：
  · 高度只问 services/platform getLayout()（状态栏 + 胶囊反推导航高，进程内缓存；H5 状态栏 0），
    页面/组件层零条件编译；
  · 微信原生胶囊无法隐藏：右侧预留 capsuleReserve 让出胶囊宽度；
  · 固定顶栏 + 同高等宽占位块（在流内），页面不用自己预留 top 间距；
  · 栏底 2rpx 流光发丝与舱体描边同语言。
  showBack 用于非 tab 页；tabBar 首页不传。
  品牌档 Logo 取 config/app 的 BRAND_LOGO_IMAGE（OSS 相对路径，域名走 VITE_OSS_HOST）；
  未配置或图片加载失败时回退 BRAND_LOGO_TEXT 方块字标（复制模板开新项目改 config 一处）。

  slots：
    right        标题之后、微信胶囊让位区之前的右侧动作（管理模式「退出管理」）；不传不渲染。
    title-extra  标题旁附加元素（如课程表单会员等级身份徽章）；不传不渲染。

  props 补充：
    manualBack  为 true 时返回键不发 route.back，只 emit('back')，由页面自行处理（如支付中二次确认）；
                默认 false 行为不变
  events：
    back  manualBack=true 时点击返回键触发
-->
<template>
	<view class="app-navbar">
		<!-- 占位块：与固定栏等高，滚动时内容从栏下露出而不是顶到屏幕上沿 -->
		<view class="app-navbar__space" :style="{ height: bar.customBarHeight + 'px' }"></view>
		<view class="app-navbar__bar" :style="{ paddingTop: bar.statusBarHeight + 'px' }">
			<view
				class="app-navbar__content"
				:style="{
					height: bar.navBarHeight + 'px',
					paddingRight: bar.capsuleReserve ? bar.capsuleReserve + 'px' : '',
				}"
			>
				<view v-if="showBack" class="app-navbar__back" hover-class="app-navbar__back--hover" @click="onBack">
					<text class="app-navbar__back-icon">‹</text>
				</view>
				<!-- 品牌档：首页用「Logo + 主标题 + 副标题」的落地页顶栏；
				     其它页保持「主色竖条 + 标题」的模块顶栏语言 -->
				<image
					v-if="brand && showLogoImage"
					class="app-navbar__logo-img"
					:src="brandLogoUrl"
					mode="aspectFit"
					@error="logoBroken = true"
				/>
				<view v-else-if="brand" class="app-navbar__logo">
					<text class="app-navbar__logo-text">{{ BRAND_LOGO_TEXT }}</text>
				</view>
				<view class="app-navbar__title-wrap">
					<!-- 标题主色竖条：scaffold .card__title 的放大版，模块标题同一语言 -->
					<view v-if="!brand" class="app-navbar__title-bar"></view>
					<view class="app-navbar__titles">
						<text class="app-navbar__title">{{ title }}</text>
						<text v-if="subtitle" class="app-navbar__subtitle">{{ subtitle }}</text>
					</view>
					<view v-if="$slots['title-extra']" class="app-navbar__title-extra">
						<slot name="title-extra" />
					</view>
				</view>
				<!-- 右侧插槽：渲染在标题之后、微信胶囊让位区（paddingRight）之前。
				     管理模式「退出管理」放这里；不传不渲染。 -->
				<view v-if="$slots.right" class="app-navbar__right">
					<slot name="right" />
				</view>
			</view>
			<!-- 栏底流光发丝：与舱体描边同参数，五个模块和顶栏连成一套 -->
			<view class="app-navbar__flow"></view>
		</view>
	</view>
</template>

<script setup>
import { computed, ref } from 'vue';
import { getLayout } from '@/services/platform';
import { route } from '@/services/route';
import { BRAND_LOGO_IMAGE, BRAND_LOGO_TEXT } from '@/config/app';
import { ossUrl } from '@/utils/oss';

const props = defineProps({
	title: { type: String, default: '' },
	// 副标题：仅品牌档（brand=true）常用；普通模块顶栏不传
	subtitle: { type: String, default: '' },
	// 品牌档：显示 Logo 方块、隐藏主色竖条（首页顶栏）
	brand: { type: Boolean, default: false },
	showBack: { type: Boolean, default: false },
	// 栈为空时的兜底页（H5 直链 / 分享落地）。默认不传 = HOME_PAGE（route.back 自己的默认值）；
	// 订单详情这类「从消息直达也应回列表」的页面传自己的列表页。
	backFallback: { type: String, default: '' },
	// 手动返回：为 true 时点击返回只 emit('back')，不再由组件自己 route.back（支付中等需拦截返回的页面用）
	manualBack: { type: Boolean, default: false },
});

const emit = defineEmits(['back']);

// 布局尺寸进程内固定，无需响应式；H5 状态栏为 0 时 paddingTop 自然为 0
const bar = getLayout();

// 品牌 Logo：优先图片；未配置或加载失败回退方块字标（不出现破图）
const brandLogoUrl = ossUrl(BRAND_LOGO_IMAGE);
const logoBroken = ref(false);
const showLogoImage = computed(() => !!brandLogoUrl && !logoBroken.value);

function onBack() {
	if (props.manualBack) {
		emit('back');
		return;
	}
	if (props.backFallback) return route.back(props.backFallback);
	route.back();
}
</script>

<style lang="scss" scoped>
.app-navbar__space {
	width: 100%;
}

.app-navbar__bar {
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	z-index: $z-nav;
	// 纯色！直接用 $nav-solid（R1 薄荷白 = #FFFFFF），与 pages.json 窗口底色同值：
	// 微信下拉回弹会连 fixed 栏一起平移，露出区是窗口纯色底——栏若带渐变、或与窗口不同值，
	// 就会色差成「一大块空白」；同值纯色让回弹观感变成「导航栏临时变高」。
	// ⚠️ 别再手算颜色：始终取 $nav-solid 这一个 token，改主题时三处一起变。
	background: $nav-solid;
}

.app-navbar__content {
	display: flex;
	align-items: center;
	padding: 0 $page-padding;
	// 微信端 paddingRight 由 capsuleReserve 内联覆盖（给原生胶囊让位），其余端走这里的默认值
}

.app-navbar__back {
	// 保留本仓 token 口径（C 仓改硬编码 56rpx 是其视觉决策，不随演进回灌）
	width: $size-icon-button;
	height: 100%;
	margin-left: -$sp-2; // 热区外扩、视觉与标题竖条对齐
	display: flex;
	align-items: center;
}

.app-navbar__back--hover {
	opacity: 0.7;
}

.app-navbar__back-icon {
	font-size: 56rpx;
	line-height: 1;
	font-weight: $fw-bold;
	color: $text-title;
	margin-top: -8rpx;
}

/* 品牌 Logo：主色渐变方块 + 单字，和首页 Hero 的「AI 登录」同一套视觉 */
.app-navbar__logo {
	width: 56rpx;
	height: 56rpx;
	margin-right: $sp-2;
	flex-shrink: 0;
	display: flex;
	align-items: center;
	justify-content: center;
	border-radius: $rd-button;
	background: linear-gradient(145deg, $color-secondary, $color-primary-dark);
	box-shadow: 0 6rpx 14rpx -7rpx rgba($color-primary, 0.7);
}

/* 品牌图片 Logo：透明底六边形，直接铺 56rpx，不再套渐变方块 */
.app-navbar__logo-img {
	width: 56rpx;
	height: 56rpx;
	margin-right: $sp-2;
	flex-shrink: 0;
}

.app-navbar__logo-text {
	font-size: 26rpx;
	font-weight: $fw-bold;
	color: $text-inverse;
	line-height: 1;
}

.app-navbar__title-wrap {
	flex: 1;
	display: flex;
	align-items: center;
	overflow: hidden;
}

/* 右侧插槽（管理模式「退出管理」）：标题之后的固定动作区，位于胶囊让位 padding 之前 */
.app-navbar__right {
	flex-shrink: 0;
	display: flex;
	align-items: center;
	margin-left: $sp-2;
}

.app-navbar__titles {
	display: flex;
	flex-direction: column;
	justify-content: center;
	min-width: 0;
}

/* 标题旁附加元素（身份徽章等）：不挤压标题，标题仍自行单行省略 */
.app-navbar__title-extra {
	flex-shrink: 0;
	display: flex;
	align-items: center;
	margin-left: $sp-1-5;
}

.app-navbar__subtitle {
	margin-top: 2rpx;
	font-size: 17rpx;
	color: $text-sub;
	letter-spacing: 0.4rpx;
	line-height: 1.2;
	overflow: hidden;
	white-space: nowrap;
	text-overflow: ellipsis;
}

.app-navbar__title-bar {
	width: 6rpx;
	height: 32rpx;
	border-radius: $rd-pill;
	background: linear-gradient(180deg, $color-primary, $color-primary-dark);
	margin-right: $sp-2;
	flex-shrink: 0;
}

.app-navbar__title {
	font-size: $fs-price;
	font-weight: $fw-semibold;
	color: $text-title;
	letter-spacing: 1rpx;
	line-height: 1;
	overflow: hidden;
	white-space: nowrap;
	text-overflow: ellipsis;
}

/* 流光发丝：与 scaffold hud-flow 同配方；keyframes 本地定义（scoped 会改写动画名） */
.app-navbar__flow {
	height: 2rpx;
	background: linear-gradient(
		115deg,
		rgba($color-primary, 0.3) 0%,
		rgba($color-primary, 1) 12%,
		rgba($color-primary, 0.22) 26%,
		rgba($text-title, 0.1) 50%,
		rgba($color-primary, 0.22) 74%,
		rgba($color-primary, 1) 88%,
		rgba($color-primary, 0.3) 100%
	);
	background-size: 200% 200%;
	animation: app-navbar-flow 4.5s linear infinite;
}

@keyframes app-navbar-flow {
	0% {
		background-position: 0% 0%;
	}
	100% {
		background-position: 100% 100%;
	}
}

</style>
