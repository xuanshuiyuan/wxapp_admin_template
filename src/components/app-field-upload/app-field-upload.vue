<!--
  app-field-upload —— 文件 / 图片上传字段（UI Kit，可移植，零业务依赖）。

  职责边界：
  · 只做「选择 / 预览 / 删除 / 进度 / 失败重试」；
  · **不做内置自动上传**：传了 uploader 才逐个上传；不传则只收集本地文件，由页面提交时上传。
    未传 uploader 时条目 status='local'，**不会出现上传进度 / 失败重试 UI**（这不是 bug，
    上传页采用提交时上传，逐文件进度/重试属于传了 uploader 的宿主场景）；
  · 不 import toast / api / services；校验失败只 emit('error', { code, message, file })。
  · 不直接 uni.uploadFile（上传函数由页面传入，页面内部走 api 层 curl.upload）。

  props：
    modelValue  [{ uid?, url?, thumb?, name?, size?, type?, status?, progress?, tempFilePath?, error? }]
                type='video' 时优先用 thumb（chooseMedia 的首帧）铺预览，没有则深色播放块
    maxCount    最多文件数（默认 9）
    accept      image | file | both | media | album-file（默认 image；图片走 chooseMedia/chooseImage；
                both 先弹动作面板，文件选项走微信聊天文件选择；
                media = 相机/相册直接选图片+视频，供案例现场媒体使用；
                album-file = 动作面板二选一：从相册选择视频 / 从聊天选择文件，供培训课程章节用）
    maxSize     单文件大小上限（MB，默认 10；<=0 不限制）
    uploader    可选异步上传函数 (file, onProgress) => Promise<string | { url, name?, size?, type? }>；
                不传时只收集本地文件，进度/重试 UI 不会出现（由页面提交时上传）
    disabled    禁用
    addText     添加按钮文案（默认「添加」）

  events：
    update:modelValue  文件列表变化
    add                 新增文件（回传本条数组）
    remove              删除文件（回传被删项）
    preview             非图片预览（图片内部调 uni.previewImage）
    retry               无 uploader 时点击重试（回传文件项）
    error               { code, message, file }：code = count | size | accept | unsupported | choose | upload
                        choose = 选择器真实失败（权限拒绝等；用户主动取消不发），页面可引导去设置页

  依赖：app-icon

  用法：
    <app-field-upload v-model="files" :max-count="5" :uploader="uploadFile" @error="onError" />
-->
<template>
  <view class="app-field-upload" :class="{ 'app-field-upload--disabled': disabled }">
    <view class="app-field-upload__grid">
      <view
        v-for="(file, index) in files"
        :key="file.uid || file.tempFilePath || file.url || index"
        class="app-field-upload__item"
        @click="onPreview(file)"
      >
        <image
          v-if="isImageFile(file) && (file.url || file.tempFilePath)"
          class="app-field-upload__thumb"
          :src="file.url || file.tempFilePath"
          mode="aspectFill"
        />
        <!-- 视频：有首帧缩略图就铺图 + 播放蒙层；老草稿没有 thumb 时用深色播放块，不再显示文件 icon -->
        <view v-else-if="isVideoFile(file)" class="app-field-upload__video">
          <image v-if="file.thumb" class="app-field-upload__thumb" :src="file.thumb" mode="aspectFill" />
          <view class="app-field-upload__video-mask">
            <app-icon name="play-circle-fill" :size="30" color="var(--app-field-upload-on-overlay)" />
            <text class="app-field-upload__video-text">视频</text>
          </view>
        </view>
        <view v-else class="app-field-upload__file">
          <app-icon name="file-text" :size="28" color="var(--app-field-upload-file-icon)" />
          <text class="app-field-upload__file-name">{{ file.name || '文件' }}</text>
        </view>

        <view v-if="file.status === 'uploading'" class="app-field-upload__overlay">
          <view class="app-field-upload__progress">
            <view
              class="app-field-upload__progress-bar"
              :style="{ width: `${file.progress || 0}%` }"
            ></view>
          </view>
          <text class="app-field-upload__overlay-text">{{ file.progress || 0 }}%</text>
        </view>

        <view
          v-else-if="file.status === 'error'"
          class="app-field-upload__overlay app-field-upload__overlay--error"
          @click.stop="onRetry(file)"
        >
          <app-icon name="reload" :size="20" color="var(--app-field-upload-on-overlay)" />
          <text class="app-field-upload__overlay-text">上传失败</text>
          <text class="app-field-upload__overlay-sub">点击重试</text>
        </view>

        <view v-if="!disabled" class="app-field-upload__remove" @click.stop="onRemove(file)">
          <app-icon name="close" :size="10" color="var(--app-field-upload-on-overlay)" />
        </view>
      </view>

      <view
        v-if="canAdd"
        class="app-field-upload__add"
        hover-class="app-field-upload__add--hover"
        @click="chooseFiles"
      >
        <app-icon name="plus" :size="26" color="var(--app-field-upload-add-icon)" />
        <text class="app-field-upload__add-text">{{ addText }}</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, ref, watch } from 'vue';

const props = defineProps({
  modelValue: { type: Array, default: () => [] },
  maxCount: { type: Number, default: 9 },
  accept: { type: String, default: 'image' }, // image | file | both | media | album-file
  maxSize: { type: Number, default: 10 }, // MB
  uploader: { type: Function, default: null },
  disabled: { type: Boolean, default: false },
  addText: { type: String, default: '添加' }
});

const emit = defineEmits(['update:modelValue', 'add', 'remove', 'preview', 'retry', 'error']);

const files = ref([]);
let uidSeed = 0;

function nextUid() {
  uidSeed += 1;
  return `f_${Date.now()}_${uidSeed}`;
}

// 外部重置 / 回填时同步；缺 uid 的项补一个，保证进度更新能定位
watch(
  () => props.modelValue,
  value => {
    const next = Array.isArray(value) ? value : [];
    files.value = next.map(file => (file && file.uid ? file : { ...(file || {}), uid: nextUid() }));
  },
  { immediate: true, deep: false }
);

const canAdd = computed(() => !props.disabled && files.value.length < props.maxCount);

function emitChange() {
  emit('update:modelValue', files.value.slice());
}

function emitError(code, message, file) {
  emit('error', { code, message, file });
}

// 选择失败分流：用户取消（errMsg 含 cancel）忽略；权限拒绝等真实失败必须上报——
// 微信拒绝授权后 chooseMedia 会一直静默 fail，吞掉的话点「添加」永远无反应且无从引导。
function onChooseFail(err) {
  const msg = (err && err.errMsg) || '';
  if (msg.indexOf('cancel') >= 0) return;
  emitError('choose', msg || '选择文件失败');
}

function isImageFile(file) {
  if (!file) return false;
  const type = String(file.type || '');
  if (type === 'image' || type.indexOf('image/') === 0) return true;
  const path = file.url || file.tempFilePath || file.name || '';
  return /\.(png|jpe?g|gif|webp|bmp|heic)$/i.test(path);
}

function isVideoFile(file) {
  if (!file) return false;
  const type = String(file.type || '');
  return type === 'video' || type.indexOf('video/') === 0;
}

/* ---------------- 选择 ---------------- */

function chooseFiles() {
  if (!canAdd.value) return;
  const remaining = props.maxCount - files.value.length;
  // media：相机/相册直接选图片 + 视频（案例现场媒体），不做「图片/文件」二次选择
  if (props.accept === 'media') {
    chooseMediaFiles(remaining);
    return;
  }
  if (props.accept === 'image') {
    chooseImages(remaining);
    return;
  }

  // album-file：培训课程章节（视频从相册选 / 课件或视频从聊天选文件）
  if (props.accept === 'album-file' && typeof uni.showActionSheet === 'function') {
    uni.showActionSheet({
      itemList: ['从相册选择', '从聊天选择文件'],
      success: res => {
        if (res.tapIndex === 0) chooseAlbumVideo(remaining);
        else chooseGeneric(remaining);
      },
      fail: onChooseFail
    });
    return;
  }

  // both：先让用户明确选「图片」还是「文件」。
  // 微信的整文件选择只能走 chooseMessageFile（从聊天记录选文件），
  // 直接弹会像在选好友；这里用动作面板把两条路径说清楚。
  if (props.accept === 'both' && typeof uni.showActionSheet === 'function') {
    uni.showActionSheet({
      itemList: ['选择图片', '选择文件'],
      success: res => {
        if (res.tapIndex === 0) chooseImages(remaining);
        else chooseGeneric(remaining);
      },
      fail: onChooseFail
    });
    return;
  }

  chooseGeneric(remaining);
}

// 从相册选择视频：chooseMedia（仅视频 / 仅相册）；不支持时回落 chooseVideo，再回落聊天文件
function chooseAlbumVideo(count) {
  if (typeof uni.chooseMedia === 'function') {
    uni.chooseMedia({
      count,
      mediaType: ['video'],
      sourceType: ['album'],
      maxDuration: 60,
      success: res => {
        addSelected(
          (res.tempFiles || []).map(file => {
            const path = file.tempFilePath || file.path || '';
            const baseName = file.name || (path ? String(path).split('/').pop().split('?')[0] : '') || 'video';
            const name = /\.[a-z0-9]+$/i.test(baseName) ? baseName : `${baseName}.mp4`;
            return {
              tempFilePath: path,
              thumb: file.thumbTempFilePath || '',
              size: file.size,
              type: 'video',
              name
            };
          })
        );
      },
      fail: onChooseFail
    });
    return;
  }
  if (typeof uni.chooseVideo === 'function') {
    uni.chooseVideo({
      sourceType: ['album'],
      compressed: false,
      success: res => {
        const path = res.tempFilePath || '';
        const baseName = path ? String(path).split('/').pop().split('?')[0] : 'video';
        const name = /\.[a-z0-9]+$/i.test(baseName) ? baseName : `${baseName}.mp4`;
        addSelected([
          {
            tempFilePath: path,
            thumb: res.thumbTempFilePath || '',
            size: res.size,
            type: 'video',
            name
          }
        ]);
      },
      fail: onChooseFail
    });
    return;
  }
  chooseGeneric(count);
}

/* media 档：chooseMedia 同时选图片与视频（相机/相册）；不支持时回落图片选择 */
function chooseMediaFiles(count) {
  if (typeof uni.chooseMedia !== 'function') {
    chooseImages(count);
    return;
  }
  uni.chooseMedia({
    count,
    mediaType: ['image', 'video'],
    sourceType: ['album', 'camera'],
    maxDuration: 60,
    success: res => {
      addSelected(
        (res.tempFiles || []).map(file => ({
          tempFilePath: file.tempFilePath || file.path,
          // 视频保留微信给的本地首帧缩略图，网格里展示视频预览而不是文件 icon
          thumb: file.thumbTempFilePath || '',
          size: file.size,
          type: file.fileType === 'video' ? 'video' : 'image',
          name: file.name || ''
        }))
      );
    },
    fail: onChooseFail
  });
}

function chooseImages(count) {
  if (typeof uni.chooseMedia === 'function') {
    uni.chooseMedia({
      count,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      success: res => {
        addSelected(
          (res.tempFiles || []).map(file => ({
            tempFilePath: file.tempFilePath || file.path,
            size: file.size,
            type: 'image',
            name: file.name || ''
          }))
        );
      },
      fail: onChooseFail
    });
    return;
  }

  if (typeof uni.chooseImage === 'function') {
    uni.chooseImage({
      count,
      success: res => {
        const paths = res.tempFilePaths || [];
        const meta = res.tempFiles || [];
        addSelected(
          paths.map((path, index) => ({
            tempFilePath: path,
            size: (meta[index] && meta[index].size) || 0,
            type: 'image',
            name: (meta[index] && meta[index].name) || ''
          }))
        );
      },
      fail: onChooseFail
    });
    return;
  }

  emitError('unsupported', '当前环境不支持图片选择');
}

function chooseGeneric(count) {
  if (typeof uni.chooseMessageFile === 'function') {
    uni.chooseMessageFile({
      count,
      type: props.accept === 'both' ? 'all' : 'file',
      success: res => addSelected(mapMessageFiles(res.tempFiles)),
      fail: onChooseFail
    });
    return;
  }

  if (typeof uni.chooseFile === 'function') {
    uni.chooseFile({
      count,
      type: 'all',
      success: res => addSelected(mapMessageFiles(res.tempFiles)),
      fail: onChooseFail
    });
    return;
  }

  // 没有整文件选择 API 时回落到图片选择（accept=both 的降级）
  chooseImages(count);
}

function mapMessageFiles(tempFiles) {
  return (tempFiles || []).map(file => ({
    tempFilePath: file.path || file.tempFilePath,
    size: file.size,
    type: file.type || '',
    name: file.name || ''
  }));
}

function addSelected(selected) {
  const list = Array.isArray(selected) ? selected : [];
  if (!list.length) return;

  const remaining = props.maxCount - files.value.length;
  if (list.length > remaining) {
    emitError('count', `最多选择 ${props.maxCount} 个文件`);
  }

  const accepted = [];
  list.slice(0, Math.max(0, remaining)).forEach(file => {
    if (props.accept === 'image' && !isImageFile(file)) {
      emitError('accept', '只能选择图片', file);
      return;
    }
    if (props.maxSize > 0 && Number(file.size) > props.maxSize * 1024 * 1024) {
      emitError('size', `单个文件不能超过 ${props.maxSize}MB`, file);
      return;
    }
    accepted.push({
      uid: nextUid(),
      url: '',
      name: file.name || '',
      size: Number(file.size) || 0,
      type: file.type || '',
      status: props.uploader ? 'uploading' : 'local',
      progress: 0,
      tempFilePath: file.tempFilePath,
      thumb: file.thumb || ''
    });
  });

  if (!accepted.length) return;
  files.value = files.value.concat(accepted);
  emitChange();
  emit('add', accepted);
  if (props.uploader) accepted.forEach(startUpload);
}

/* ---------------- 上传 ---------------- */

function patchItem(uid, patch) {
  let found = false;
  const next = files.value.map(file => {
    if (file.uid !== uid) return file;
    found = true;
    return { ...file, ...patch };
  });
  if (!found) return; // 上传途中被删除：不要复活
  files.value = next;
  emitChange();
}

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
      const res = typeof result === 'string' ? { url: result } : result || {};
      // 保留 uploader 返回的额外业务字段（如 object_key / media_type）：
      // 草稿提交需要 object key，不能只留展示 URL。
      patchItem(uid, {
        ...res,
        status: 'done',
        progress: 100,
        url: res.url || file.url || '',
        name: res.name || file.name,
        size: res.size || file.size,
        type: res.type || file.type
      });
    })
    .catch(error => {
      const message = (error && error.message) || '上传失败';
      patchItem(uid, { status: 'error', error: message });
      emit('error', { code: 'upload', message, file });
    });
}

/* ---------------- 预览 / 删除 / 重试 ---------------- */

function onPreview(file) {
  if (isImageFile(file)) {
    const urls = files.value
      .filter(item => isImageFile(item))
      .map(item => item.url || item.tempFilePath)
      .filter(Boolean);
    const current = file.url || file.tempFilePath;
    if (urls.length && typeof uni.previewImage === 'function') {
      uni.previewImage({ urls, current });
      return;
    }
  }
  emit('preview', file);
}

function onRemove(file) {
  if (props.disabled) return;
  files.value = files.value.filter(item => item.uid !== file.uid);
  emitChange();
  emit('remove', file);
}

function onRetry(file) {
  if (props.disabled) return;
  if (!props.uploader) {
    emit('retry', file);
    return;
  }
  startUpload(file);
}
</script>

<style lang="scss" scoped>
.app-field-upload {
  // ---- 可移植配置：换项目只改这一段 ----
  --app-field-upload-tile: 200rpx;
  --app-field-upload-gap: #{$sp-2};
  --app-field-upload-radius: #{$rd-chip};
  --app-field-upload-bg: #{$bg-fill-chip};
  --app-field-upload-border: #{$border-color};
  --app-field-upload-add-bg: #{$color-primary-light};
  --app-field-upload-add-border: #{$color-primary};
  --app-field-upload-add-icon: #{$color-primary-dark};
  --app-field-upload-add-text: #{$color-primary-dark};
  --app-field-upload-file-icon: #{$color-primary-dark};
  --app-field-upload-progress: #{$color-primary};
  // 状态遮罩族：深底白字，换项目只改这组变量
  --app-field-upload-overlay-bg: #{$bg-mask};
  --app-field-upload-overlay-error-bg: rgba($color-danger, 0.78);
  --app-field-upload-overlay-text: #{$text-inverse};
  --app-field-upload-overlay-track: rgba($text-inverse, 0.3);
  --app-field-upload-on-overlay: #{$text-inverse};
  // ------------------------------------
  width: 100%;
}

.app-field-upload__grid {
  display: flex;
  flex-wrap: wrap;
}

.app-field-upload__item,
.app-field-upload__add {
  position: relative;
  width: var(--app-field-upload-tile);
  height: var(--app-field-upload-tile);
  box-sizing: border-box;
  margin: 0 var(--app-field-upload-gap) var(--app-field-upload-gap) 0;
  overflow: hidden;
  border-radius: var(--app-field-upload-radius);
}

.app-field-upload__item {
  background-color: var(--app-field-upload-bg);
  border: 1rpx solid var(--app-field-upload-border);
}

.app-field-upload__thumb {
  display: block;
  width: 100%;
  height: 100%;
}

/* 视频卡：有 thumb 时铺首帧，缺 thumb 时用深色底 + 播放图标，不再退化成文件 icon */
.app-field-upload__video {
  position: relative;
  width: 100%;
  height: 100%;
  background-color: rgba($text-title, 0.82);
}

.app-field-upload__video-mask {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.app-field-upload__video-text {
  margin-top: 4rpx;
  font-size: $fs-micro;
  line-height: 1;
  color: $text-inverse;
}

.app-field-upload__file {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: $sp-2;
  box-sizing: border-box;
}

.app-field-upload__file-name {
  width: 100%;
  margin-top: $sp-1;
  text-align: center;
  font-size: $fs-micro;
  color: $text-main;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

/* ---------------- 状态遮罩 ---------------- */

.app-field-upload__overlay {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background-color: var(--app-field-upload-overlay-bg);
}

.app-field-upload__overlay--error {
  background-color: var(--app-field-upload-overlay-error-bg);
}

.app-field-upload__progress {
  width: 120rpx;
  height: 6rpx;
  overflow: hidden;
  border-radius: $rd-pill;
  background-color: var(--app-field-upload-overlay-track);
}

.app-field-upload__progress-bar {
  height: 100%;
  border-radius: $rd-pill;
  background-color: var(--app-field-upload-progress);
  transition: width $duration-fast $ease-standard;
}

.app-field-upload__overlay-text {
  margin-top: $sp-1;
  font-size: $fs-micro;
  color: var(--app-field-upload-overlay-text);
  line-height: 1;
}

.app-field-upload__overlay-sub {
  margin-top: 4rpx;
  font-size: 18rpx;
  color: var(--app-field-upload-overlay-text);
  opacity: 0.85;
  line-height: 1;
}

.app-field-upload__remove {
  position: absolute;
  top: 4rpx;
  right: 4rpx;
  width: 36rpx;
  height: 36rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background-color: var(--app-field-upload-overlay-bg);
}

/* ---------------- 添加 ---------------- */

.app-field-upload__add {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border: 2rpx dashed var(--app-field-upload-add-border);
  background-color: var(--app-field-upload-add-bg);
}

.app-field-upload__add--hover {
  background-color: $bg-hover;
}

.app-field-upload__add-text {
  margin-top: $sp-1;
  font-size: $fs-caption;
  font-weight: $fw-medium;
  color: var(--app-field-upload-add-text);
  line-height: 1;
}

.app-field-upload--disabled {
  opacity: 0.55;
}
</style>