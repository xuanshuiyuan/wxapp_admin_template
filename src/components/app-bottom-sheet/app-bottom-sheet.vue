<!--
  app-bottom-sheet —— 底部弹层（UI Kit，可移植）。

  为什么收成组件：管理首页子菜单、管理员列表「分配角色」等弹层是同一套骨架
  （遮罩 + 拖拽条 + 标题/副标 + 内容 + 底部出口），逐页手写会在圆角、内距、
  取消按钮上漂移。内容与动作都由调用方通过插槽传入，组件只负责壳。

  props：
    show       是否显示（v-model:show）
    title      标题
    subtitle   副标题（可选）
    cancelText 底部整宽取消按钮文案；传空串 = 不渲染（默认「取消」）
  events：
    update:show   显隐变化
    close         点遮罩 / 取消按钮关闭后
    cancel        点取消按钮（同时也 emit close）
  slots：
    default    内容区
    footer     自定义底部动作行（如「取消 / 保存」）；传了就不渲染默认取消按钮
  依赖：uview-plus `u-popup`（与 app-option-sheet 同为登记例外；scaffold 已统一 `flex:none`）
-->
<template>
	<u-popup
		:show="show"
		mode="bottom"
		round
		:close-on-click-overlay="true"
		@close="onMaskClose"
	>
		<view class="app-bottom-sheet">
			<!-- 拖拽条：给「可从底部收起」一个视觉把手 -->
			<view class="app-bottom-sheet__grab"></view>

			<view v-if="title || subtitle" class="app-bottom-sheet__head">
				<text v-if="title" class="app-bottom-sheet__title">{{ title }}</text>
				<text v-if="subtitle" class="app-bottom-sheet__sub">{{ subtitle }}</text>
			</view>

			<!-- 内容区可滚动：子菜单/选项变多时不会顶出屏幕（与 app-modal 同款 max-height + scroll-view） -->
			<scroll-view class="app-bottom-sheet__body" scroll-y>
				<slot />
			</scroll-view>

			<view v-if="$slots.footer" class="app-bottom-sheet__footer">
				<slot name="footer" />
			</view>
			<view
				v-else-if="cancelText"
				class="app-bottom-sheet__cancel"
				hover-class="app-bottom-sheet__cancel--hover"
				@click="onCancel"
			>
				{{ cancelText }}
			</view>
		</view>
	</u-popup>
</template>

<script setup>
const props = defineProps({
	show: { type: Boolean, default: false },
	title: { type: String, default: '' },
	subtitle: { type: String, default: '' },
	cancelText: { type: String, default: '取消' }
});

const emit = defineEmits(['update:show', 'close', 'cancel']);

function close() {
	emit('update:show', false);
}

function onMaskClose() {
	close();
	emit('close');
}

function onCancel() {
	close();
	emit('cancel');
	emit('close');
}
</script>

<style lang="scss" scoped>
.app-bottom-sheet {
	// ---- 可移植配置：换项目只改这一段 ----
	--app-sheet-bg: #{$bg-card};
	--app-sheet-radius: #{$rd-card};
	--app-sheet-grab: #{$border-color};
	--app-sheet-title: #{$text-title};
	--app-sheet-sub: #{$text-muted};
	--app-sheet-cancel-bg: #{$bg-fill-chip};
	--app-sheet-cancel-text: #{$text-sub};
	// ------------------------------------
	padding: $sp-2 $page-padding $sp-4;
	/* 安全区：先给不含 env 的回退，再叠加（小程序兼容） */
	padding-bottom: $sp-4;
	padding-bottom: calc(#{$sp-4} + #{$safe-bottom});
	background-color: var(--app-sheet-bg);
}

.app-bottom-sheet__grab {
	width: 72rpx;
	height: 8rpx;
	margin: 0 auto $sp-1;
	border-radius: $rd-pill;
	background-color: var(--app-sheet-grab);
}

.app-bottom-sheet__head {
	padding: $sp-1 $sp-0-5 $sp-2;
}

.app-bottom-sheet__title {
	display: block;
	font-size: $fs-cta;
	font-weight: $fw-semibold;
	color: var(--app-sheet-title);
}

.app-bottom-sheet__sub {
	display: block;
	margin-top: $sp-0-5;
	font-size: $fs-caption;
	color: var(--app-sheet-sub);
}

.app-bottom-sheet__body {
	max-height: 60vh;
}

.app-bottom-sheet__cancel {
	margin-top: $sp-2;
	height: $size-cta-h;
	display: flex;
	align-items: center;
	justify-content: center;
	border-radius: $rd-button;
	background-color: var(--app-sheet-cancel-bg);
	color: var(--app-sheet-cancel-text);
	font-size: $fs-label;
	font-weight: $fw-semibold;
}

.app-bottom-sheet__cancel--hover {
	background-color: $bg-hover;
}
</style>