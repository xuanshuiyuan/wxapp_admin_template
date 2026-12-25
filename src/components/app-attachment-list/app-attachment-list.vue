<!--
  app-attachment-list —— 附件文件列表（UI Kit，可移植，零业务依赖）。

  职责：展示附件（原始文件名 + 大小 + 扩展名徽标），只读可点击查看；
  editable 时可选择文件、校验（扩展名 / 单文件大小 / 数量上限）并调页面传入的 uploader 上传；
  行内展示上传进度 / 失败重试 / 删除。上传页（可编辑）、上传预览与案例详情（只读）共用。

  props：
    items        Array<{ uid?, name, size, file_ext?, url?, object_key?, status?, progress?, error?, tempFilePath? }>
                 status: uploading | done | error（缺省视为 done）
    editable     Boolean=false；可编辑模式显示删除按钮与「添加附件」
    maxCount     Number=9 附件数量上限
    maxSizeMB    Number=20 单文件大小上限（MB）
    acceptExts   Array=['pdf','doc','docx','xls','xlsx','ppt','pptx'] 扩展名白名单（不带点）
    uploader     Function(file, onProgress) => Promise<{ name?, size?, file_ext?, object_key?, url? }>
                 可空；传了才在选中后自动上传
    addText      String='添加附件'

  events：
    update:items  列表变化（新数组）
    add           新增条目（回传本次新增数组）
    remove        删除条目（回传被删项）
    tap           点击条目（查看）
    retry         点击失败项「重试」（已同时触发内部重新上传，页面一般无需再处理）
    error         { code, message, file }：code = count | size | accept | upload | unsupported

  slots：
    actions       行尾附加动作（作用域 { item }），传了替代默认删除/箭头区
    empty         无附件占位（默认不渲染）

  依赖：app-icon

  用法：
    <app-attachment-list v-model:items="form.attachments" editable :uploader="uploadAttachment" @tap="openAttachment" />
-->
<template>
	<view class="app-attachment-list">
		<view v-if="files.length" class="app-attachment-list__rows">
			<!-- 行点击必须 stop：小程序里自定义事件 tap 与原生 tap 同名，不停冒泡会同时触发父级 @tap（第二次收到的是原生 event，无 url） -->
			<view
				v-for="(item, index) in files"
				:key="item.uid || index"
				class="app-attachment-list__row"
				:class="{ 'app-attachment-list__row--divider': index > 0 }"
				@click.stop="onRowClick(item)"
			>
				<view class="app-attachment-list__icon">
					<text class="app-attachment-list__icon-text">{{ extText(item) }}</text>
				</view>

				<view class="app-attachment-list__main">
					<text class="app-attachment-list__name">{{ item.name || '--' }}</text>
					<text v-if="item.status === 'error'" class="app-attachment-list__meta app-attachment-list__meta--error">
						{{ item.error || '上传失败' }}
					</text>
					<text v-else class="app-attachment-list__meta">{{ sizeText(item.size) }}</text>
					<view v-if="item.status === 'uploading'" class="app-attachment-list__progress">
						<view class="app-attachment-list__progress-bar" :style="{ width: `${item.progress || 0}%` }"></view>
					</view>
				</view>

				<view class="app-attachment-list__trail">
					<view v-if="$slots.actions" @click.stop>
						<slot name="actions" :item="item"></slot>
					</view>
					<template v-else>
						<text v-if="item.status === 'uploading'" class="app-attachment-list__percent">{{ item.progress || 0 }}%</text>
						<view v-else-if="item.status === 'error'" class="app-attachment-list__retry" @click.stop="onRetry(item)">
							重试
						</view>
						<!-- 上传中 / 失败 / 完成：editable 一律保留删除入口（失败项不能只留重试，否则保存/提交死锁） -->
						<view
							v-if="editable && (item.status === 'uploading' || item.status === 'error')"
							class="app-attachment-list__remove app-attachment-list__remove--gap"
							@click.stop="onRemove(item)"
						>
							<app-icon name="close" :size="11" color="var(--app-attachment-remove-icon)" />
						</view>
						<view
							v-else-if="editable && item.status !== 'uploading' && item.status !== 'error'"
							class="app-attachment-list__remove"
							@click.stop="onRemove(item)"
						>
							<app-icon name="close" :size="11" color="var(--app-attachment-remove-icon)" />
						</view>
						<view v-else-if="item.status !== 'uploading' && item.status !== 'error'" class="app-attachment-list__chev"></view>
					</template>
				</view>
			</view>
		</view>

		<slot v-else name="empty"></slot>

		<view
			v-if="editable && canAdd"
			class="app-attachment-list__add"
			hover-class="app-attachment-list__add--hover"
			@click="chooseFiles"
		>
			<app-icon name="plus" :size="15" color="var(--app-attachment-add-color)" />
			<text class="app-attachment-list__add-text">{{ addText }}</text>
		</view>
	</view>
</template>

<script setup>
import { computed, ref, watch } from 'vue';

const props = defineProps({
	items: { type: Array, default: () => [] },
	editable: { type: Boolean, default: false },
	maxCount: { type: Number, default: 9 },
	maxSizeMB: { type: Number, default: 20 },
	acceptExts: { type: Array, default: () => ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx'] },
	uploader: { type: Function, default: null },
	addText: { type: String, default: '添加附件' }
});

const emit = defineEmits(['update:items', 'add', 'remove', 'tap', 'retry', 'error']);

const files = ref([]);
let uidSeed = 0;

function nextUid() {
	uidSeed += 1;
	return `att_${Date.now()}_${uidSeed}`;
}

watch(
	() => props.items,
	value => {
		const next = Array.isArray(value) ? value : [];
		files.value = next.map(item => (item && item.uid ? item : { ...(item || {}), uid: nextUid() }));
	},
	{ immediate: true, deep: false }
);

const canAdd = computed(() => props.editable && files.value.length < props.maxCount);

function emitChange() {
	emit('update:items', files.value.slice());
}

function emitError(code, message, file) {
	emit('error', { code, message, file });
}

function patchItem(uid, patch) {
	let found = false;
	const next = files.value.map(item => {
		if (item.uid !== uid) return item;
		found = true;
		return { ...item, ...patch };
	});
	// 上传途中被删除的条目不要复活
	if (!found) return;
	files.value = next;
	emitChange();
}

function extOf(item) {
	const direct = String((item && item.file_ext) || '').replace(/^\./, '').toLowerCase();
	if (direct) return direct;
	const name = String((item && (item.name || item.tempFilePath)) || '');
	const match = /\.([a-z0-9]+)$/i.exec(name);
	return match ? match[1].toLowerCase() : '';
}

function extText(item) {
	const ext = extOf(item);
	return ext ? ext.toUpperCase() : 'FILE';
}

/** 大小换算（G-26）：<1024B 显示 B、<1MB 整 KB、≥1MB 一位小数 MB */
function sizeText(size) {
	const n = Number(size);
	if (!Number.isFinite(n) || n <= 0) return '--';
	if (n < 1024) return `${Math.round(n)} B`;
	if (n < 1024 * 1024) return `${Math.round(n / 1024)} KB`;
	return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}

/* ---------------- 选择 ---------------- */

function onChooseFail(err) {
	const msg = String((err && err.errMsg) || '');
	if (/cancel/i.test(msg)) return;
	emitError('unsupported', '选择文件失败');
}

function mapPickedFile(file) {
	return {
		tempFilePath: file.path || file.tempFilePath || '',
		name: file.name || '',
		size: Number(file.size) || 0,
		type: file.type || ''
	};
}

function chooseFiles() {
	if (!canAdd.value) return;
	const remaining = props.maxCount - files.value.length;
	if (typeof uni.chooseMessageFile === 'function') {
		uni.chooseMessageFile({
			count: remaining,
			type: 'file',
			success: res => addSelected((res.tempFiles || []).map(mapPickedFile)),
			fail: onChooseFail
		});
		return;
	}
	if (typeof uni.chooseFile === 'function') {
		uni.chooseFile({
			count: remaining,
			type: 'all',
			success: res => addSelected((res.tempFiles || []).map(mapPickedFile)),
			fail: onChooseFail
		});
		return;
	}
	emitError('unsupported', '当前环境不支持选择文件');
}

function addSelected(selected) {
	const list = Array.isArray(selected) ? selected : [];
	if (!list.length) return;

	const remaining = props.maxCount - files.value.length;
	if (list.length > remaining) {
		emitError('count', `最多添加 ${props.maxCount} 个附件`);
	}

	const accepted = [];
	list.slice(0, Math.max(0, remaining)).forEach(file => {
		const ext = extOf({ name: file.name });
		if (!props.acceptExts.includes(ext)) {
			emitError('accept', `不支持该文件格式：仅支持 ${props.acceptExts.map(item => `.${item}`).join('/')}`, file);
			return;
		}
		if (props.maxSizeMB > 0 && Number(file.size) > props.maxSizeMB * 1024 * 1024) {
			emitError('size', `单个附件不能超过 ${props.maxSizeMB}MB`, file);
			return;
		}
		accepted.push({
			uid: nextUid(),
			name: file.name || '',
			size: Number(file.size) || 0,
			file_ext: ext,
			url: '',
			object_key: '',
			status: props.uploader ? 'uploading' : 'done',
			progress: 0,
			error: '',
			tempFilePath: file.tempFilePath
		});
	});

	if (!accepted.length) return;
	files.value = files.value.concat(accepted);
	emitChange();
	emit('add', accepted);
	if (props.uploader) accepted.forEach(startUpload);
}

/* ---------------- 上传 ---------------- */

function startUpload(file) {
	if (!props.uploader) {
		emit('retry', file);
		return;
	}
	const uid = file.uid;
	patchItem(uid, { status: 'uploading', progress: 0, error: '' });

	const onProgress = progress => {
		const value = Math.max(0, Math.min(100, Math.round(Number(progress) || 0)));
		patchItem(uid, { progress: value });
	};

	Promise.resolve()
		.then(() => props.uploader(file, onProgress))
		.then(result => {
			const res = result || {};
			patchItem(uid, {
				...res,
				status: 'done',
				progress: 100,
				error: '',
				name: res.name || file.name,
				size: Number(res.size) || file.size,
				file_ext: res.file_ext || file.file_ext,
				object_key: res.object_key || file.object_key,
				url: res.url || file.url || ''
			});
		})
		.catch(error => {
			const message = (error && error.message) || '上传失败';
			patchItem(uid, { status: 'error', error: message });
			emitError('upload', message, file);
		});
}

function onRetry(item) {
	emit('retry', item);
	if (props.uploader) startUpload(item);
}

function onRemove(item) {
	const target = files.value.find(entry => entry.uid === item.uid);
	files.value = files.value.filter(entry => entry.uid !== item.uid);
	emitChange();
	emit('remove', target || item);
}

function onRowClick(item) {
	if (item.status === 'uploading') return;
	if (props.editable && item.status === 'error') {
		onRetry(item);
		return;
	}
	emit('tap', item);
}
</script>

<style lang="scss" scoped>
.app-attachment-list {
	// ---- 可移植配置：换项目只改这一段 ----
	--app-attachment-divider: #{$divider-color};
	--app-attachment-icon-bg: #{$color-primary-light};
	--app-attachment-icon-color: #{$color-primary-dark};
	--app-attachment-name-color: #{$text-title};
	--app-attachment-meta-color: #{$text-sub};
	--app-attachment-danger-color: #{$color-danger};
	--app-attachment-progress-track: #{$bg-fill-chip};
	--app-attachment-progress-fill: #{$color-primary};
	--app-attachment-remove-bg: #{$bg-fill-chip};
	--app-attachment-remove-icon: #{$text-sub};
	--app-attachment-chev-color: #{$text-muted};
	--app-attachment-add-bg: #{$color-primary-light};
	--app-attachment-add-border: #{$color-primary-mid};
	--app-attachment-add-color: #{$color-primary-dark};
	// ------------------------------------
}

.app-attachment-list__row {
	display: flex;
	align-items: center;
	min-height: 104rpx;
	box-sizing: border-box;
	padding: 12rpx 0;
}

.app-attachment-list__row--divider {
	border-top: 1rpx solid var(--app-attachment-divider);
}

.app-attachment-list__icon {
	width: 64rpx;
	height: 64rpx;
	flex-shrink: 0;
	display: flex;
	align-items: center;
	justify-content: center;
	border-radius: 16rpx;
	background-color: var(--app-attachment-icon-bg);
}

.app-attachment-list__icon-text {
	font-size: 18rpx;
	font-weight: $fw-bold;
	color: var(--app-attachment-icon-color);
	line-height: 1;
}

.app-attachment-list__main {
	flex: 1;
	min-width: 0;
	margin-left: $sp-2;
}

.app-attachment-list__name {
	display: block;
	font-size: $fs-body;
	font-weight: $fw-medium;
	color: var(--app-attachment-name-color);
	line-height: 1.4;
	overflow: hidden;
	white-space: nowrap;
	text-overflow: ellipsis;
}

.app-attachment-list__meta {
	display: block;
	margin-top: 2rpx;
	font-size: $fs-micro;
	color: var(--app-attachment-meta-color);
	line-height: 1.4;
}

.app-attachment-list__meta--error {
	color: var(--app-attachment-danger-color);
}

.app-attachment-list__progress {
	height: 6rpx;
	margin-top: 8rpx;
	border-radius: $rd-pill;
	background-color: var(--app-attachment-progress-track);
	overflow: hidden;
}

.app-attachment-list__progress-bar {
	height: 100%;
	border-radius: $rd-pill;
	background-color: var(--app-attachment-progress-fill);
}

.app-attachment-list__trail {
	flex-shrink: 0;
	margin-left: $sp-2;
	display: flex;
	align-items: center;
}

.app-attachment-list__percent {
	font-size: $fs-micro;
	color: var(--app-attachment-meta-color);
}

.app-attachment-list__retry {
	display: inline-flex;
	align-items: center;
	height: 52rpx;
	padding: 0 20rpx;
	border-radius: $rd-tag;
	background-color: $color-primary-light;
	color: var(--app-attachment-icon-color);
	font-size: $fs-micro;
	font-weight: $fw-semibold;
	line-height: 1;
}

.app-attachment-list__remove {
	width: 52rpx;
	height: 52rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	border-radius: 50%;
	background-color: var(--app-attachment-remove-bg);
}

.app-attachment-list__remove--gap {
	margin-left: 8rpx;
}

.app-attachment-list__chev {
	width: 14rpx;
	height: 14rpx;
	margin-right: 6rpx;
	border-top: 3rpx solid var(--app-attachment-chev-color);
	border-right: 3rpx solid var(--app-attachment-chev-color);
	transform: rotate(45deg);
}

.app-attachment-list__add {
	display: flex;
	align-items: center;
	justify-content: center;
	height: 88rpx;
	margin-top: $sp-2;
	border-radius: $rd-chip;
	border: 1rpx solid var(--app-attachment-add-border);
	background-color: var(--app-attachment-add-bg);
}

.app-attachment-list__add--hover {
	opacity: 0.75;
}

.app-attachment-list__add-text {
	margin-left: 8rpx;
	font-size: $fs-body;
	font-weight: $fw-semibold;
	color: var(--app-attachment-add-color);
}
</style>