<!--
  app-entity-card —— 实体行卡（UI Kit，可移植）。

  为什么收成组件：管理端列表的「管理员卡」「角色卡」是同一骨架——
  头部（头像/名称区 + 右侧状态点）+ 主体（meta / 说明 / 进度等）+ 底部动作行；
  两页各写一套必然在圆角、内距、状态点语言上漂移。

  props：
    status    { text, tone } 右侧状态点；tone = ok | warn | off；不传不渲染
    muted     整卡弱化（停用行：头像与名称降彩，不压整卡灰底）
    actions   是否渲染动作区（默认 true）；页面按权限算好传 false 时连分隔线一起消失
    tappable  整卡可点（默认 false）；点击 emit('tap')，动作区按钮用 catchtap 不会误触
  slots：
    head      头部左侧内容（头像 / 名称 / 标签），由页面组织
    default   主体内容（meta 行 / 说明 / 进度条）
    actions   底部动作行（app-button size=sm）；不传不渲染
  ⚠️ 小程序把「多节点插槽」自动包进一个 `<view slot="…">`，块级子节点会纵向堆叠。
     head / actions 传多个节点时，页面必须自己包一层 flex 行容器（如 manager/list 的
     `admin-mgr__head` / `admin-mgr__acts`），否则头像与名称、多个按钮会上下排列。

  events：tap 整卡点击（tappable=true 时；行内按钮 catchtap 不冒泡）
  依赖：无

  用法：
    <app-entity-card :status="{ text: '正常', tone: 'ok' }">
      <template #head>…头像 + 名称…</template>
      <view>138****8388 · 最近登录 …</view>
      <template #actions><app-button size="sm" variant="ghost">编辑</app-button></template>
    </app-entity-card>
-->
<template>
	<view class="app-entity-card" :class="{ 'app-entity-card--muted': muted }" @click.stop="onCardTap">
		<view class="app-entity-card__head">
			<view class="app-entity-card__head-main">
				<slot name="head" />
			</view>
			<view v-if="status && status.text" class="app-entity-card__status" :class="`app-entity-card__status--${toneOf(status)}`">
				<view class="app-entity-card__dot"></view>
				<text>{{ status.text }}</text>
			</view>
		</view>

		<slot />

		<view v-if="actions && $slots.actions" class="app-entity-card__actions">
			<slot name="actions" />
		</view>
	</view>
</template>

<script setup>
const props = defineProps({
	status: { type: Object, default: null },
	muted: { type: Boolean, default: false },
	// 动作区是否渲染：页面按权限算好后传入；false 时连分隔线一起不渲染
	actions: { type: Boolean, default: true },
	// 整卡可点（跳详情）：动作区里的 app-button 用 catchtap，不会冒泡触发本卡
	tappable: { type: Boolean, default: false }
});

const emit = defineEmits(['tap']);

function onCardTap() {
	if (!props.tappable) return;
	emit('tap');
}

const TONES = ['ok', 'warn', 'off'];

function toneOf(status) {
	return TONES.includes(status && status.tone) ? status.tone : 'off';
}
</script>

<style lang="scss" scoped>
.app-entity-card {
	// ---- 可移植配置：换项目只改这一段 ----
	--app-entity-card-bg: #{$bg-card};
	--app-entity-card-radius: #{$rd-card};
	--app-entity-card-shadow: #{$shadow-card};
	--app-entity-card-gap: #{$card-gap};
	--app-entity-card-padding: #{$sp-3};
	--app-entity-card-title: #{$text-title};
	--app-entity-card-muted: #{$text-muted};
	--app-entity-card-sub: #{$text-sub};
	--app-entity-card-divider: #{$divider-color};
	--app-entity-card-ok: #{$color-success};
	--app-entity-card-warn: #{$color-warning};
	--app-entity-card-off: #{$text-muted};
	// ------------------------------------
	padding: var(--app-entity-card-padding) #{$sp-4};
	border-radius: var(--app-entity-card-radius);
	background-color: var(--app-entity-card-bg);
	box-shadow: var(--app-entity-card-shadow);
}

.app-entity-card__head {
	display: flex;
	align-items: flex-start;
}

.app-entity-card__head-main {
	flex: 1;
	min-width: 0;
	display: flex;
	align-items: center;
}

.app-entity-card__status {
	flex-shrink: 0;
	margin-left: $sp-2;
	display: flex;
	align-items: center;
	font-size: $fs-caption;
	color: var(--app-entity-card-sub);
}

.app-entity-card__dot {
	width: 12rpx;
	height: 12rpx;
	margin-right: 8rpx;
	border-radius: 50%;
	background-color: var(--app-entity-card-off);
}

.app-entity-card__status--ok .app-entity-card__dot {
	background-color: var(--app-entity-card-ok);
}

.app-entity-card__status--warn .app-entity-card__dot {
	background-color: var(--app-entity-card-warn);
}

.app-entity-card__actions {
	display: flex;
	flex-wrap: nowrap;
	align-items: center;
	// 行内动作默认一行：能放下就不换行（换行会让卡片高低不一）
	margin-top: $sp-2;
	padding-top: $sp-2;
	border-top: 1rpx solid var(--app-entity-card-divider);
}

.app-entity-card--muted .app-entity-card__head-main {
	opacity: 0.72;
}
</style>