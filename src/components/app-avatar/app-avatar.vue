<!--
  app-avatar —— 图片 / 首字头像（UI Kit，可移植，零业务依赖）。

  为什么收成组件：B 端会员列表、会员详情头卡、订单列表、订单详情会员卡都要展示
  同一类圆形头像（`avatar` 非空展示图片，加载失败或为空回退首字，封禁/停用置灰），
  四页各写一套会出现尺寸、圆角、回退与失败状态漂移。

  props：
    src          头像图片 URL（非空时展示 image；加载失败自动回退首字）
    name         名称（取首字；英文统一大写）
    fallback     名称缺失时的兜底首字（如「会」）
    size         头像直径（rpx，数字或带单位字符串；默认 72）
    fontSize     首字字号（rpx，数字或带单位字符串；默认 25）
    muted        封禁/停用置灰（背景与首字走弱化色，图片降透明度）

  events：无（纯展示）
  依赖：utils/text（avatarText 纯函数）

  用法：
    <app-avatar :src="item.avatar" :name="displayName(item)" fallback="会" :size="72" :font-size="25" :muted="item.status !== 1" />
-->
<template>
	<view class="app-avatar" :class="{ 'app-avatar--muted': muted }" :style="boxStyle">
		<image
			v-if="showImage"
			class="app-avatar__img"
			:src="srcUrl"
			mode="aspectFill"
			@error="onError"
		/>
		<text v-else>{{ initial }}</text>
	</view>
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import { avatarText } from '@/utils/text';

const props = defineProps({
	src: { type: String, default: '' },
	name: { type: String, default: '' },
	fallback: { type: String, default: '' },
	size: { type: [Number, String], default: 72 },
	fontSize: { type: [Number, String], default: 25 },
	muted: { type: Boolean, default: false }
});

const failed = ref(false);

const srcUrl = computed(() => String(props.src || '').trim());
const showImage = computed(() => !!srcUrl.value && !failed.value);
const initial = computed(() => avatarText(props.name, props.fallback || ''));

// 换图（如重拉后拿到新 URL）时清掉上次失败标记，重新尝试加载
watch(srcUrl, () => {
	failed.value = false;
});

const boxStyle = computed(() => ({
	width: toRpx(props.size),
	height: toRpx(props.size),
	fontSize: toRpx(props.fontSize)
}));

function toRpx(value) {
	if (typeof value === 'number') return `${value}rpx`;
	const text = String(value || '').trim();
	return /^\d+(\.\d+)?$/.test(text) ? `${text}rpx` : text;
}

function onError() {
	failed.value = true;
}
</script>

<style lang="scss" scoped>
.app-avatar {
	// ---- 可移植配置：换项目只改这一段 ----
	--app-avatar-bg: linear-gradient(145deg, #{$color-primary}, #{$color-primary-dark});
	--app-avatar-fg: #{$text-inverse};
	--app-avatar-muted-bg: #{$bg-fill-chip};
	--app-avatar-muted-fg: #{$text-sub};
	// ------------------------------------
	flex-shrink: 0;
	display: flex;
	align-items: center;
	justify-content: center;
	border-radius: 50%;
	background: var(--app-avatar-bg);
	color: var(--app-avatar-fg);
	font-weight: $fw-semibold;
	overflow: hidden;
	box-sizing: border-box;
}

.app-avatar--muted {
	background: var(--app-avatar-muted-bg);
	color: var(--app-avatar-muted-fg);
}

.app-avatar__img {
	display: block;
	width: 100%;
	height: 100%;
}

.app-avatar--muted .app-avatar__img {
	opacity: 0.55;
}
</style>