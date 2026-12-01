<!--
  单选选项抽屉（跨分包共用，easycom 自动注册）。

  ⚠️ 依赖 uview 的 u-popup（未迁移），不属于严格零依赖 UI Kit；选项卡片已收敛到
     app-option-list，本组件只保留抽屉壳 / 标题 / 空态，不再重复实现选项卡样式。

  形态：底部弹层，选项 = 行卡；选中 = 主色浅底 + 主色描边 + 右侧 ✓。
  选项集由调用方给（`[{ value, label }]`）——业务枚举一律取契约 / config，不在组件里写字面量。

  props：show/title/options/current/emptyText
  events：update:show、pick(value)
-->
<template>
	<u-popup :show="show" mode="bottom" :round="24" :safe-area-inset-bottom="true" @close="close">
		<view class="app-option-sheet">
			<view class="app-option-sheet__head">
				<view class="app-option-sheet__blade"></view>
				<text class="app-option-sheet__title">{{ title }}</text>
				<view class="app-option-sheet__close" @click="close">
					<app-icon name="close" :size="16" color="var(--app-option-sheet-close-color)" />
				</view>
			</view>

			<app-option-list
				v-if="options.length"
				:options="options"
				:model-value="current"
				@change="pick"
			/>

			<!-- 选项暂缺（异步拉取中 / 后端没给）：给一行说明，不摆空弹层 -->
			<view v-else class="app-option-sheet__empty">
				<text>{{ emptyText || '暂无可选项' }}</text>
			</view>
		</view>
	</u-popup>
</template>

<script setup>
defineProps({
	show: { type: Boolean, default: false },
	title: { type: String, default: '' },
	// [{ value, label }]——value 可以是整数枚举、字符串或空串（空串常用作「不限」档）
	options: { type: Array, default: () => [] },
	current: { type: [Number, String], default: null },
	// 选项为空时的说明文案（不传则「暂无可选项」）
	emptyText: { type: String, default: '' }
});

const emit = defineEmits(['update:show', 'pick']);

function close() {
	emit('update:show', false);
}

// app-option-list 单选 change 直接给新值（可能是 0 / 空串，不做 falsy 判断）
function pick(value) {
	emit('pick', value);
}
</script>

<style lang="scss" scoped>
.app-option-sheet {
	// ---- 可移植配置：换项目只改这一段 ----
	--app-option-sheet-bg: #{$bg-card};
	--app-option-sheet-close-color: #{$text-sub};
	// ------------------------------------
	padding: $sp-6 $sp-4 calc(#{$sp-6} + 24rpx);
	background: var(--app-option-sheet-bg);
}

.app-option-sheet__head {
	display: flex;
	align-items: center;
	margin-bottom: $sp-4;
}

.app-option-sheet__close {
	display: flex;
	align-items: center;
	justify-content: center;
	color: var(--app-option-sheet-close-color);
}

.app-option-sheet__blade {
	width: 6rpx;
	height: 32rpx;
	margin-right: 12rpx;
	border-radius: $rd-pill;
	background: linear-gradient(180deg, $color-primary, $color-primary-dark);
}

.app-option-sheet__title {
	flex: 1;
	font-size: $fs-label;
	font-weight: $fw-semibold;
	color: $text-title;
	letter-spacing: 1rpx;
}

.app-option-sheet__empty {
	padding: $sp-6 0;
	text-align: center;
	font-size: $fs-body;
	color: $text-muted;
}
</style>