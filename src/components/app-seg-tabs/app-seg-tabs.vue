<!--
  app-seg-tabs —— 分段 Tab（UI Kit，可移植）。

  列表「待处理 / 已完成」这类二/多分法切换的统一实现。
  选中态口径（随主题 token，本仓 = 极光紫；C 端源仓为薄荷绿，视觉自动跟色）：
  · 选中 = 主色深档实底 + 白字 + 轻阴影
  · 未选中 = 白底 + 次要文字 + 浅描边
  ⚠️ 不要改成「白底主色字」——实底选中态是源仓与用户确认过的定版口径。

  ⚠️ 样式在组件内用 scoped 声明：uni-app 默认给组件开 addGlobalClass，但为保证组件自带样式、
     不依赖 vendor 默认值，仍以 scoped 为准；scaffold 的 .seg-tabs 已在 T22 删除。

  props：
    items       [{ label, value, count?, icon? }]，2~4 项；count>0 时在标签后内嵌红圈角标；
                icon 仅 icon 款使用（取值同 app-icon）
    modelValue  当前值
    variant     solid（默认，选中主色深档实底）| underline（下划线页签）
                | pill（灰底槽 + 白色选中块）| icon（图标在上文字在下）
                | scroll（横滑档：宽度随内容，适合 5+ 状态页签；整宽出血）
  events：
    update:modelValue / change（点当前项不发事件）

  依赖：app-count-badge

  用法：
    <app-seg-tabs v-model="tab" :items="[{ label: '维修案例', value: 'case' }, { label: '培训课程', value: 'course' }]" @change="onTabChange" />
    <app-seg-tabs v-model="tab" variant="underline" :items="[{ label: '全部', value: 'all' }, { label: '未读', value: 'unread', count: 5 }]" />
    <app-seg-tabs v-model="tab" variant="scroll" :items="[{ label: '全部', value: 0 }, { label: '草稿', value: 10 }, …]" />
-->
<template>
	<!-- 横滑档：宽度随内容、整宽出血；selected/badge 语义与其它款一致 -->
	<scroll-view v-if="variant === 'scroll'" class="seg-tabs seg-tabs--scroll" scroll-x>
		<view class="seg-tabs__track">
			<view
				v-for="item in items"
				:key="item.value"
				class="seg-tabs__item seg-tabs__item--scroll"
				:class="{ 'seg-tabs__item--on': item.value === modelValue }"
				:hover-class="item.value === modelValue ? 'none' : 'seg-tabs__item--hover'"
				@click="onPick(item.value)"
			>
				<view class="seg-tabs__main">
					<view class="seg-tabs__text">
						<text class="seg-tabs__label">{{ item.label }}</text>
						<view v-if="hasCount(item)" class="seg-tabs__badge">
							<app-count-badge :count="item.count" size="sm" />
						</view>
					</view>
				</view>
			</view>
		</view>
	</scroll-view>

	<view v-else class="seg-tabs" :class="`seg-tabs--${variant}`">
		<!-- pill 款滑块：宽度与选中项等宽，纯百分比 translateX 平移到选中项（CSS 过渡） -->
		<view
			v-if="variant === 'pill' && activeIndex >= 0"
			class="seg-tabs__thumb"
			:style="thumbStyle"
		></view>
		<view
			v-for="item in items"
			:key="item.value"
			class="seg-tabs__item"
			:class="{ 'seg-tabs__item--on': item.value === modelValue }"
			:hover-class="item.value === modelValue ? 'none' : 'seg-tabs__item--hover'"
			@click="onPick(item.value)"
		>
			<view class="seg-tabs__main">
				<app-icon v-if="variant === 'icon' && item.icon" class="seg-tabs__icon" :name="item.icon" />
				<view class="seg-tabs__text">
					<text class="seg-tabs__label">{{ item.label }}</text>
					<view v-if="hasCount(item)" class="seg-tabs__badge">
						<app-count-badge :count="item.count" size="sm" />
					</view>
				</view>
			</view>
			<!-- 下划线款：选中项底部指示条（压在容器分隔线上） -->
			<view v-if="variant === 'underline' && item.value === modelValue" class="seg-tabs__indicator" />
		</view>
	</view>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
	// [{ label, value, count?, icon? }]，2~4 项
	items: { type: Array, default: () => [] },
	modelValue: { type: [String, Number], default: '' },
	// solid：选中主色深档实底白字；underline：透明底 + 主色文字 + 底部短指示条；
	// pill：灰底槽 + 白色选中块；icon：图标在上、文字在下（item.icon）
	variant: { type: String, default: 'solid' }
})
const emit = defineEmits(['update:modelValue', 'change'])

// 当前选中下标：pill 滑块按它平移；-1 时不渲染滑块（modelValue 不在 items 里）
const activeIndex = computed(() =>
	props.items.findIndex(item => item.value === props.modelValue)
)

// 滑块宽度 = 单项宽度（扣除轨道左右 6rpx 内边距）：百分比 calc 在 WXSS 可控；
// translateX 用纯百分比，避免 calc(百分比 + px) 做 transform（项目禁令）。
const thumbStyle = computed(() => {
	const count = Math.max(props.items.length, 1);
	const index = Math.max(activeIndex.value, 0);
	return {
		width: `calc(${100 / count}% - ${12 / count}rpx)`,
		transform: `translateX(${index * 100}%)`
	};
})

// 只有可解析且 >0 的 count 才渲染角标（非数字 / 0 一律不渲染）
function hasCount(item) {
	const num = Number(item && item.count)
	return Number.isFinite(num) && num > 0
}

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
	// underline / pill / icon 变体
	--seg-tabs-on-underline-color: #{$color-primary-dark};
	--seg-tabs-indicator-bg: #{$color-primary-dark};
	--seg-tabs-track-bg: #{$bg-fill-chip};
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
	/* 选中主色深档底上，角标白描边改成同底色（设计稿 .seg-tabs__item--on .seg-tabs__count） */
	--app-count-badge-ring: #{$color-primary-dark};
}

.seg-tabs__item--hover {
	opacity: 0.85;
}

/* 标签 + 未读角标：角标不挤压标签，整体仍在页签内居中 */
.seg-tabs__main {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	min-width: 0;
}

.seg-tabs__text {
	display: inline-flex;
	align-items: center;
	min-width: 0;
}

.seg-tabs__label {
	line-height: 1;
}

.seg-tabs__badge {
	display: inline-flex;
	align-items: center;
	margin-left: 6rpx;
	/* 光学对齐：红圈盒比中文行盒高、墨迹中心偏下，微提 2rpx 与文案墨迹中心齐平 */
	position: relative;
	top: -2rpx;
}

/* ---------------- 变体：scroll（横滑档；5+ 状态页签） ---------------- */

.seg-tabs--scroll {
	/* scroll-view 覆盖 flex 轨道：整宽出血 + 内容横向滚动 */
	display: block;
	width: auto;
	margin: 0 (-$page-padding);
	padding-bottom: $sp-3;
	border-bottom: 1rpx solid var(--seg-tabs-divider);
	white-space: nowrap;
}

.seg-tabs__track {
	display: inline-flex;
	align-items: center;
	padding: 0 $page-padding;
}

.seg-tabs__item--scroll {
	flex: 0 0 auto;
	min-width: 118rpx;
	padding: 0 $sp-3;
}

.seg-tabs__item--scroll + .seg-tabs__item--scroll {
	margin-left: $sp-2;
}

/* ---------------- 变体：underline（下划线页签） ---------------- */
.seg-tabs--underline {
	padding-bottom: 0;
}

.seg-tabs--underline .seg-tabs__item {
	position: relative;
	height: 76rpx;
	border: 0;
	background-color: transparent;
	color: var(--seg-tabs-color);
	box-shadow: none;
}

.seg-tabs--underline .seg-tabs__item--on {
	background-color: transparent;
	border-color: transparent;
	color: var(--seg-tabs-on-underline-color);
	box-shadow: none;
	/* 白底宿主：角标描边回落默认白，不沿用实底款的主色深档 */
	--app-count-badge-ring: #{$bg-card};
}

.seg-tabs__indicator {
	position: absolute;
	left: 50%;
	bottom: 0;
	width: 40rpx;
	height: 3rpx;
	border-radius: 2rpx;
	background-color: var(--seg-tabs-indicator-bg);
	transform: translateX(-50%);
}

/* ---------------- 变体：pill（灰底槽 + 主色滑块，滑动带过渡） ---------------- */
.seg-tabs--pill {
	position: relative;
	padding: 6rpx;
	border-bottom: 0;
	border-radius: $rd-pill;
	background-color: var(--seg-tabs-track-bg);
}

/* 选中滑块：主色实底，跟选中项等宽；切换时平移有过渡，扫过中间项 */
.seg-tabs__thumb {
	position: absolute;
	top: 6rpx;
	bottom: 6rpx;
	left: 6rpx;
	border-radius: $rd-pill;
	background-color: var(--seg-tabs-on-bg);
	box-shadow: $shadow-tab;
	transition: transform 0.22s ease;
	pointer-events: none;
}

.seg-tabs--pill .seg-tabs__item {
	position: relative;
	z-index: 1; /* 文字压在滑块之上 */
	height: 60rpx;
	border: 0;
	border-radius: $rd-pill;
	background-color: transparent;
	color: var(--seg-tabs-color);
	box-shadow: none;
}

/* 胶囊款单项之间不留缝：滑块按等宽步进，留缝会与选中项错位 */
.seg-tabs--pill .seg-tabs__item + .seg-tabs__item {
	margin-left: 0;
}

.seg-tabs--pill .seg-tabs__item--on {
	background-color: transparent;
	color: var(--seg-tabs-on-color);
	box-shadow: none;
	/* 主色深档滑块上，角标描边改成同底色 */
	--app-count-badge-ring: #{$color-primary-dark};
}

/* ---------------- 变体：icon（图标在上、文字在下） ---------------- */
.seg-tabs--icon .seg-tabs__item {
	height: 96rpx;
	border: 0;
	background-color: transparent;
	color: var(--seg-tabs-color);
	box-shadow: none;
}

.seg-tabs--icon .seg-tabs__item--on {
	background-color: transparent;
	border-color: transparent;
	color: var(--seg-tabs-on-underline-color);
	box-shadow: none;
	--app-count-badge-ring: #{$bg-card};
}

.seg-tabs--icon .seg-tabs__main {
	flex-direction: column;
}

.seg-tabs__icon {
	display: flex;
	align-items: center;
	line-height: 1;
}

.seg-tabs--icon .seg-tabs__label {
	margin-top: 6rpx;
	font-size: $fs-caption;
}
</style>