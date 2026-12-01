<!--
  组件演示页（分包 pages-sub/showcase）。

  只做展示：静态 demo 数据 + 可点开的交互示例，不接业务接口。
  入口：首页「组件演示」四宫格 / 我的页底部「组件演示」。
  页壳：app-hud-page（showBack、无 tabbar、不传 pull）。
-->
<template>
	<app-hud-page title="组件演示" show-back>
		<app-seg-tabs v-model="category" :items="CATEGORIES" class="showcase__cats" />

		<text class="showcase__note">
			标注「仅参考」的组件当前业务页未引用，供新页面选用；其余组件在 5 tab / 表单页有实际使用。
		</text>

		<!-- ---------------- 页面壳 ---------------- -->
		<view v-if="showGroup('shell')" class="showcase__section">
			<app-section title="页面壳" aside="项目级" />
			<text class="showcase__note">
				用途：5 个 tab 页统一壳（navbar + 全局反馈 + 可选下拉 + scroll-view + tabbar）。
				不要：新 tab 页再手写这套结构。
				组件：app-hud-page / app-navbar / app-tabbar / app-refresher / app-list-state / app-skeleton。
			</text>
			<view class="card showcase__box">
				<text class="showcase__label">骨架 type=card</text>
				<app-skeleton type="card" :count="1" />
				<text class="showcase__label showcase__mt">骨架 type=list（count=2）</text>
				<app-skeleton type="list" :count="2" />
				<text class="showcase__label showcase__mt">骨架 type=text</text>
				<app-skeleton type="text" />
			</view>
			<view class="card showcase__box">
				<text class="showcase__label">空态（empty）</text>
				<app-list-state :empty="true" empty-text="示例空态" @retry="toast('空态重试')" />
			</view>
			<view class="card showcase__box">
				<text class="showcase__label">整页错误（error，无旧数据）</text>
				<app-list-state error="网络异常，请稍后重试" @retry="toast('错误重试')" />
			</view>
			<view class="card showcase__box">
				<text class="showcase__label">刷新失败但有旧列表（hasItems + error：只出底部重试行）</text>
				<app-list-state :has-items="true" error="刷新失败" @retry="toast('底部重试')" />
				<text class="showcase__label showcase__mt">加载更多（loading）</text>
				<app-list-state :has-items="true" :loading="true" />
				<text class="showcase__label showcase__mt">已到底（finished）</text>
				<app-list-state :has-items="true" :finished="true" />
				<text class="showcase__label showcase__mt">显式加载更多（more + loaded/total，点击加载，满 12 转到底）</text>
				<app-list-state
					:has-items="true"
					more
					:loaded="demoMoreLoaded"
					:total="12"
					:finished="demoMoreLoaded >= 12"
					@more="onDemoMore"
				/>
			</view>
			<text class="showcase__note">
				app-tabbar 只在 tab 页由 app-hud-page 的 current 渲染（本页是子页，不渲染）；
				app-refresher 由 pull 自动接线，本页不传 pull，故不渲染下拉指示器；
				app-navbar 的 brand 品牌档（Logo 方块 + 副标题）见首页顶栏；
				firstLoading 骨架态即上方 app-skeleton 的 list 预设（app-list-state 内部转发）；
				more 开启时「有数据 / 未到底 / 未在加载」出一行显式「加载更多（n / total）」，
				首屏撑不满一屏、触底加载够不着时用；不传 more 则维持触底自动加载；
				page-scroll 页面滚动模式（表单页：页面自身滚动 + 键盘余量）见登录页 / 新建 demo 页。
			</text>
		</view>

		<!-- ---------------- 表单 ---------------- -->
		<view v-if="showGroup('form')" class="showcase__section">
			<app-section title="表单" aside="编辑层示例" />
			<text class="showcase__note">
				用途：表单行 / 输入 / 单选多选 / 滑块开关 / 全屏字段编辑层。
				不要：把会弹键盘的 input 放进弹层；日期/附件不要用全屏编辑层。
				组件：app-form-row / app-form-picker / app-input / app-search / app-option-list / app-slider / app-switch / app-field-datetime / app-field-upload / app-field-editor / app-chip-group / app-field-block / app-seg-tabs（仅参考）。
				app-field-editor：不传 `save` → 按钮「确认」（页面校验/写回）；传 `save` → 按钮「保存」（内部 loading，成功后关闭）——「保存模式」行可体验。
				多行文本：行内按换行完整展示当前内容，点击行进入编辑层编辑。
				app-form-row 的 required / unit / hint / error / missing / 值区插槽档位见第二张卡。
			</text>

			<view class="card showcase__form">
				<!-- 单行文本：表单行 → 全屏编辑层 -->
				<app-form-row
					:label="DEMO_EDITORS[0].label"
					:value="DEMO_EDITORS[0].value"
					placeholder="点击编辑"
					arrow
					@tap="openEditor(DEMO_EDITORS[0])"
				/>

				<!-- 多行文本：行内完整换行展示当前内容；点击进全屏编辑层编辑 -->
				<app-form-row
					:label="DEMO_EDITORS[1].label"
					:value="multilineValue"
					placeholder="点击编辑"
					arrow
					wrap-value
					:divider="true"
					@tap="openEditor(DEMO_EDITORS[1])"
				/>

				<!-- 选项：表单行 → 全屏编辑层（单选 / 多选限数 / 搜索） -->
				<app-form-row
					:label="DEMO_EDITORS[2].label"
					:value="optionLabels(DEMO_EDITORS[2].value)"
					placeholder="点击编辑"
					arrow
					:divider="true"
					@tap="openEditor(DEMO_EDITORS[2])"
				/>
				<app-form-row
					:label="DEMO_EDITORS[3].label"
					:value="optionLabels(DEMO_EDITORS[3].value)"
					placeholder="点击编辑"
					arrow
					:divider="true"
					@tap="openEditor(DEMO_EDITORS[3])"
				/>
				<app-form-row
					:label="DEMO_EDITORS[4].label"
					:value="optionLabels(DEMO_EDITORS[4].value)"
					placeholder="点击编辑"
					arrow
					:divider="true"
					@tap="openEditor(DEMO_EDITORS[4])"
				/>
				<!-- 保存模式：传 save 的编辑层（内部 loading / 失败保持打开） -->
				<app-form-row
					label="保存模式"
					:value="saveModeValue"
					placeholder="点击体验 save 编辑层"
					arrow
					:divider="true"
					@tap="openSaveEditor"
				/>
				<app-form-picker
					v-model="pickerValue"
					mode="selector"
					:options="PICKER_OPTIONS"
					label="下拉示例"
					placeholder="请选择"
					:divider="true"
				/>
				<app-form-picker
					v-model="pickerDate"
					mode="date"
					label="日期示例"
					placeholder="请选择日期"
					:divider="true"
				/>
				<app-form-picker
					v-model="pickerTime"
					mode="time"
					label="时间示例"
					placeholder="请选择时间"
					:divider="true"
				/>
				<app-form-picker
					v-model="pickerError"
					mode="selector"
					:options="PICKER_OPTIONS"
					label="校验示例"
					required
					placeholder="请选择"
					error="该项为必填"
					:divider="true"
				/>
			</view>

			<!-- 表单行档位：required / unit / hint / error / missing / 空值 / suffix 芯片 / 值区插槽 -->
			<view class="card showcase__form">
				<app-form-row label="总电压" value="537.6" unit="V" required />
				<app-form-row
					label="额定容量"
					value="280"
					unit="Ah"
					hint="hint：行下辅助提示"
					:divider="true"
				/>
				<app-form-row
					label="联系电话"
					value="12345"
					error="error：手机号格式不正确"
					:divider="true"
				/>
				<app-form-row label="软件版本" missing :divider="true" />
				<app-form-row
					label="备注"
					placeholder="空值时出 placeholder"
					arrow
					:divider="true"
					@tap="toast('空值行点击')"
				/>
				<app-form-row label="绑定手机" value="138****0000" :divider="true">
					<template #suffix>
						<view class="tag tag--ok showcase__row-chip">已验证</view>
					</template>
				</app-form-row>
				<app-form-row label="行内输入" :divider="true">
					<app-input
						v-model="inlineInput"
						class="showcase__row-input"
						placeholder="值区插槽嵌 app-input"
					/>
				</app-form-row>
			</view>

			<view class="card showcase__box">
				<app-input v-model="inputText" placeholder="app-input 默认变体" />
				<view class="showcase__plain-box">
					<app-input v-model="plainText" variant="plain" placeholder="plain 变体（编辑层顶部）" />
				</view>
				<app-input v-model="numText" type="digit" class="showcase__mt" placeholder="type=digit（数字键盘）" />
				<app-input v-model="pwdText" password class="showcase__mt" placeholder="password" />
				<app-input
					v-model="bioText"
					multiline
					auto-height
					class="showcase__mt"
					placeholder="multiline + autoHeight（自增高多行）"
				/>
				<app-input model-value="禁用态" disabled class="showcase__mt" />
			</view>

			<!-- 表单控件：单选 / 多选 / 滑块 / 开关 / 附件（附件不进编辑层） -->
			<view class="card showcase__box">
				<text class="showcase__label">单选</text>
				<app-option-list v-model="singleValue" :options="OPTION_ITEMS" />
				<text class="showcase__label showcase__mt">单选（allowDeselect 可反选）</text>
				<app-option-list v-model="deselectValue" :options="OPTION_ITEMS" allow-deselect />
				<text class="showcase__label showcase__mt">多选</text>
				<app-option-list v-model="multiValue" :options="OPTION_ITEMS" multiple :columns="2" />
				<text class="showcase__label showcase__mt">滑块</text>
				<app-slider v-model="sliderValue" :min="0" :max="100" unit="%" />
				<text class="showcase__label showcase__mt">滑块（step=10，showValue=false）</text>
				<app-slider v-model="sliderStepValue" :min="0" :max="100" :step="10" :show-value="false" />
				<text class="showcase__label showcase__mt">滑块（disabled）</text>
				<app-slider :model-value="40" disabled unit="%" />
				<view class="showcase__switch-row showcase__mt">
					<text class="showcase__label">开关</text>
					<app-switch v-model="switchValue" />
				</view>
				<view class="showcase__switch-row showcase__mt">
					<text class="showcase__label">开关（disabled）</text>
					<app-switch :model-value="true" disabled />
				</view>
				<text class="showcase__label showcase__mt">日期 / 时间（app-field-datetime，原生 picker 不弹键盘）</text>
				<app-field-datetime v-model="fieldDate" mode="date" />
				<view class="showcase__mt">
					<app-field-datetime v-model="fieldDateTime" mode="datetime" placeholder="请选择日期时间" />
				</view>
				<view class="showcase__mt">
					<app-field-datetime v-model="fieldTime" mode="time" placeholder="mode=time 请选择时间" />
				</view>
			</view>

			<view class="card showcase__box">
				<text class="showcase__label">附件上传（内嵌，不进编辑层；accept=both，max 3）</text>
				<app-field-upload
					v-model="showcaseFiles"
					accept="both"
					:max-count="3"
					@error="onUploadError"
					@preview="toast('文件预览')"
				/>
				<text class="showcase__label showcase__mt">accept=image（默认，仅图片，max 2）</text>
				<app-field-upload v-model="imageFiles" :max-count="2" @error="onUploadError" />
				<text class="showcase__label showcase__mt">disabled</text>
				<app-field-upload :model-value="[]" disabled />
				<text class="showcase__hint">
					不传 uploader 只收集本地文件（页面提交时上传）；传 uploader 才逐个自动上传，出现进度 / 失败重试。
					maxSize 超限 / 超数量只 emit error，由页面提示。
				</text>
			</view>

			<view class="card showcase__composer">
				<app-chat-composer
					v-model="chatText"
					placeholder="composer 变体（对话输入）"
					bottom-gap="0rpx"
					@send="onChatSend"
					@confirm="onChatSend"
				>
					<template #footer>
						<text class="showcase__hint">footer 插槽：免责声明 / 辅助提示</text>
					</template>
				</app-chat-composer>
			</view>

			<view class="card showcase__composer">
				<app-chat-composer
					model-value="发送中…"
					:loading="true"
					:show-voice="false"
					placeholder="loading 发送中态"
					bottom-gap="0rpx"
				/>
			</view>
			<text class="showcase__note">上：loading（AI 页发送中）+ showVoice=false；disabled 档同理传 disabled。</text>

			<view class="card showcase__box">
				<app-seg-tabs v-model="segValue" :items="SEG_ITEMS" />
			</view>

			<view class="card showcase__box">
				<app-search readonly placeholder="readonly 入口（点击去检索）" @tap="toast('readonly 点击')" />
				<app-search
					v-model="searchText"
					class="showcase__mt"
					placeholder="editable 搜索"
					clearable
					mic
					@confirm="toast('搜索')"
					@mic="toast('语音输入')"
				/>
				<app-search size="sm" class="showcase__mt" placeholder="size=sm" />
				<app-search disabled class="showcase__mt" placeholder="disabled" />
			</view>

			<!-- 胶囊单选组：换行 / ghost 动作芯片 / 横滑轨道 -->
			<view class="card showcase__box">
				<text class="showcase__label">胶囊单选（app-chip-group，换行 + ghost 动作芯片）</text>
				<app-chip-group
					v-model="chipValue"
					:items="SEARCH_OPTIONS.slice(0, 4)"
					ghost-text="更多 +"
					@ghost="toast('ghost 动作芯片')"
				/>
			</view>
			<text class="showcase__label">横滑轨道（scrollable，整宽出血；案例页分类在用）</text>
			<app-chip-group v-model="chipScrollValue" :items="SEARCH_OPTIONS" scrollable />

			<!-- 竖排字段块：label 上 + 控件下（login / demo-create 在用） -->
			<view class="card showcase__box showcase__mt">
				<text class="showcase__label">竖排字段（app-field-block：label 上 + 控件下，required 红星）</text>
				<app-field-block label="名称" required>
					<app-input v-model="blockName" placeholder="请输入名称" />
				</app-field-block>
			</view>

			<view class="showcase__btns">
				<view v-for="demo in DEMO_EDITORS" :key="demo.key" class="showcase__btn-cell">
					<app-button variant="ghost" size="sm" @tap="openEditor(demo)">
						{{ demo.label }}
					</app-button>
				</view>
			</view>
		</view>

		<!-- ---------------- 筛选 ---------------- -->
		<view v-if="showGroup('filter')" class="showcase__section">
			<app-section title="筛选" aside="option-sheet 仅参考" />
			<text class="showcase__note">
				用途：已选 chips / 原生 fixed 筛选层 / 选项卡片。
				不要：把业务枚举写进组件。
				组件：app-filter-chips / app-filter-sheet / app-option-list / app-option-sheet。
			</text>

			<app-filter-chips :filters="chips" @remove="removeChip" @add="addChip" />

			<view class="showcase__btns">
				<view class="showcase__btn-cell">
					<app-button variant="ghost" size="sm" @tap="filterVisible = true">打开筛选层</app-button>
				</view>
				<view class="showcase__btn-cell">
					<app-button variant="ghost" size="sm" @tap="sheetVisible = true">打开选项抽屉</app-button>
				</view>
			</view>

			<view class="card showcase__box">
				<text class="showcase__label">单列</text>
				<app-option-list v-model="singleValue" :options="OPTION_ITEMS" />
			</view>
			<view class="card showcase__box">
				<text class="showcase__label">双列多选</text>
				<app-option-list v-model="multiValue" :options="OPTION_ITEMS" multiple :columns="2" />
			</view>
		</view>

		<!-- ---------------- 展示 ---------------- -->
		<view v-if="showGroup('display')" class="showcase__section">
			<app-section title="展示" aside="业务在用" />
			<text class="showcase__note">
				用途：区块标题 / 结果摘要行 / 入口宫格 / 结果行 / 菜单行 / 箭头图标。
				不要：把业务字段写进组件。
				组件：app-section / app-result-head / app-entry-grid / app-result-row / app-list-row / app-chevron / app-icon。
			</text>

			<!-- 结果摘要行：link 文字链 / chip 描边胶囊两档 -->
			<app-result-head
				prefix="找到"
				:count="12"
				suffix="条相关知识"
				action-prefix="排序："
				action-text="匹配度"
				@action="toast('切换排序')"
			/>
			<app-result-head :count="4" suffix="条故障案例" action-text="最新发布" action-variant="chip" />

			<app-entry-grid :items="ENTRY_ITEMS" @pick="onEntryPick" />
			<app-entry-grid
				class="showcase__tall"
				:items="ENTRY_ITEMS.slice(0, 2)"
				variant="tall"
				@pick="onEntryPick"
			/>

			<view class="card showcase__list">
				<app-result-row
					title="结果行示例"
					meta="meta 文本由页面传入"
					link-text="查看详情"
					:status="{ text: '示例', tone: 'ok' }"
					:divider="false"
					:last="true"
					@tap="toast('结果行点击')"
					@link="toast('结果行链接')"
				>
					<template #body>
						<view class="showcase__pills">
							<view class="tag tag--ok">标签</view>
							<view class="tag tag--info">标签</view>
						</view>
					</template>
					<template #foot>
						<text>foot 插槽：工时 / 采纳等事实</text>
					</template>
				</app-result-row>
			</view>

			<view class="card showcase__list">
				<app-list-row
					title="菜单行示例"
					desc="描述文字"
					badge="3"
					:divider="false"
					@tap="toast('菜单行点击')"
				/>
			</view>

			<view class="card showcase__icons">
				<view class="showcase__icon-cell"><app-chevron /></view>
				<view class="showcase__icon-cell"><app-chevron direction="down" /></view>
				<view class="showcase__icon-cell"><app-chevron latin /></view>
				<view class="showcase__icon-cell"><app-icon name="search" :size="18" /></view>
				<view class="showcase__icon-cell"><app-icon name="mic" :size="18" /></view>
			</view>
		</view>

		<!-- ---------------- 操作 ---------------- -->
		<view v-if="showGroup('action')" class="showcase__section">
			<app-section title="操作" aside="footer-bar 仅参考" />
			<text class="showcase__note">
				用途：主次按钮 / 图标按钮 / 底部操作栏 / 文字链。
				不要：页面里再手写 .btn。
				组件：app-button / app-icon-button / app-footer-bar。
			</text>

			<view class="showcase__btns">
				<view class="showcase__btn-cell">
					<app-button variant="primary" @tap="toast('primary')">primary</app-button>
				</view>
				<view class="showcase__btn-cell">
					<app-button variant="ghost" @tap="toast('ghost')">ghost</app-button>
				</view>
				<view class="showcase__btn-cell">
					<app-button variant="soft" @tap="toast('soft')">soft</app-button>
				</view>
				<view class="showcase__btn-cell">
					<app-button variant="danger" @tap="toast('danger')">danger</app-button>
				</view>
				<view class="showcase__btn-cell">
					<app-button variant="default" @tap="toast('default')">default</app-button>
				</view>
			</view>
			<view class="showcase__btns">
				<view class="showcase__btn-cell">
					<app-button size="sm" @tap="toast('sm')">sm</app-button>
				</view>
				<view class="showcase__btn-cell">
					<app-button size="md" @tap="toast('md')">md</app-button>
				</view>
				<view class="showcase__btn-cell">
					<app-button size="lg" @tap="toast('lg')">lg</app-button>
				</view>
			</view>

			<app-button variant="primary" block :loading="btnLoading" @tap="demoButtonLoading">
				block / loading
			</app-button>
			<app-button variant="primary" block disabled class="showcase__mt">disabled</app-button>
			<app-button variant="primary" block open-type="share" class="showcase__mt">
				openType=share（演示：拉起微信分享）
			</app-button>
			<text class="showcase__note showcase__mt">
				openType=share 只用于演示原生按钮能力；其它 app-button 没有 open-type，不会触发分享。
			</text>

			<view class="showcase__btns showcase__mt">
				<view class="showcase__btn-cell"><app-icon-button icon="mic" /></view>
				<view class="showcase__btn-cell"><app-icon-button icon="plus" variant="soft" /></view>
				<view class="showcase__btn-cell"><app-icon-button icon="arrow-right" variant="primary" /></view>
			</view>

			<app-footer-bar :fixed="false" class="showcase__mt">
				<app-button variant="primary" block @tap="toast('底部操作栏')">footer-bar（静态）</app-button>
			</app-footer-bar>

			<view class="showcase__link" @tap="toast('文字链')">
				<text>文字链</text>
				<app-chevron />
			</view>
		</view>

		<!-- ---------------- 标签 / 版式 ---------------- -->
		<view class="showcase__section">
			<app-section title="标签 / 版式" aside="scaffold 类" />
			<text class="showcase__note">
				用途：scaffold 保留类。
				不要：再新增同一语义的私有样式。
				类名：.card / .glass / .kv / .tag / .tip / .state / .more（管理端「流光玻璃」口径）。
			</text>

			<view class="card showcase__box">
				<text class="t-h3">.card</text>
				<view class="kv">
					<text class="kv__k">键</text>
					<text class="kv__v">值</text>
				</view>
				<view class="kv">
					<text class="kv__k">键</text>
					<text class="kv__v">值</text>
				</view>
			</view>

			<view class="glass showcase__box">
				<text class="t-h3">.glass（玻璃卡；MP 端按近实心白降级）</text>
			</view>

			<view class="card showcase__box showcase__pills">
				<view class="tag tag--ok">ok</view>
				<view class="tag tag--warn">warn</view>
				<view class="tag tag--danger">danger</view>
				<view class="tag tag--info">info</view>
				<view class="tag tag--brand">brand</view>
			</view>

			<view class="tip">.tip 辅助提示</view>
			<view class="state">
				<text class="state__text">.state 状态块</text>
				<view class="state__retry">重试</view>
			</view>
			<view class="more">.more 加载更多文案</view>
		</view>

		<!-- ---------------- 反馈 ---------------- -->
		<view class="showcase__section">
			<app-section title="反馈" aside="全局渲染器" />
			<text class="showcase__note">
				用途：全局 modal / toast / loading。
				组件：app-modal / app-toast / app-loading（由 app-hud-page 统一挂载）。
			</text>
			<view class="showcase__btns">
				<view class="showcase__btn-cell">
					<app-button variant="ghost" size="sm" @tap="demoAlert">alert</app-button>
				</view>
				<view class="showcase__btn-cell">
					<app-button variant="ghost" size="sm" @tap="demoConfirm">confirm</app-button>
				</view>
				<view class="showcase__btn-cell">
					<app-button variant="ghost" size="sm" @tap="demoToast">toast</app-button>
				</view>
				<view class="showcase__btn-cell">
					<app-button variant="ghost" size="sm" @tap="demoLoading">loading</app-button>
				</view>
			</view>
		</view>

		<!-- ---------------- 浮层示例（fixed 槽：不要放 scroll body） ---------------- -->
		<template #fixed>
		<app-field-editor
			ref="editorRef"
			v-model:show="editorVisible"
			:title="editorTitle"
			:top-inset="statusBarHeight"
			:auto-focus="editorAutoFocus"
			@cancel="onEditorCancel"
			@confirm="onEditorConfirm"
		>
			<template #default="{ shouldFocus }">
				<app-field-text
					v-if="editorKind === 'text' || editorKind === 'textarea'"
					v-model="editorDraft"
					:multiline="editorKind === 'textarea'"
					:maxlength="40"
					placeholder="请输入内容"
					:focus="shouldFocus"
				/>
				<app-field-options
					v-else-if="editorIsOptions"
					v-model="editorDraft"
					:options="editorKind === 'optionsSearch' ? SEARCH_OPTIONS : OPTION_ITEMS"
					:multiple="editorKind === 'optionsMulti'"
					:searchable="editorKind === 'optionsSearch'"
					:min="editorKind === 'optionsMulti' ? 1 : 0"
					:max="editorKind === 'optionsMulti' ? 3 : 0"
					:columns="2"
				/>
			</template>

			<template #description>
				<text v-if="editorError" class="showcase__error">{{ editorError }}</text>
				<text class="showcase__rule">{{ editorRule }}</text>
			</template>
		</app-field-editor>

		<!-- save 模式编辑层：内部 loading、成功自动关；失败 save-error 保持打开 -->
		<app-field-editor
			ref="saveEditorRef"
			v-model:show="saveEditorVisible"
			title="保存模式"
			:top-inset="statusBarHeight"
			auto-focus
			:save="demoSave"
			@confirm="toast('保存成功（演示）')"
			@save-error="onSaveError"
		>
			<template #default="{ shouldFocus }">
				<app-field-text
					v-model="saveDraft"
					:maxlength="40"
					placeholder="请输入内容"
					:focus="shouldFocus"
				/>
			</template>
			<template #description>
				<text class="showcase__rule">
					传 save → 按钮「保存」：内部 loading，成功后自动关闭并写回行值；
					清空内容再保存 → save-error，层保持打开、由页面 toast 提示。
				</text>
			</template>
		</app-field-editor>

		<app-filter-sheet
			v-model:show="filterVisible"
			:groups="FILTER_GROUPS"
			:model-value="filterModel"
			title="筛选示例"
			subtitle="单选 / 多选 / 重置 / 应用"
			@apply="onFilterApply"
			@reset="onFilterReset"
		/>

		<app-option-sheet
			:show="sheetVisible"
			title="选项抽屉"
			:options="SHEET_OPTIONS"
			:current="sheetValue"
			@update:show="sheetVisible = $event"
			@pick="onSheetPick"
		/>
		</template>
	</app-hud-page>
</template>

<script setup>
import { computed, ref } from 'vue';
import { onBackPress, onShareAppMessage } from '@dcloudio/uni-app';
import { alert, confirm } from '@/composables/useModal';
import { toast, withLoading } from '@/services/toast';
import { getLayout } from '@/services/platform';

const statusBarHeight = getLayout().statusBarHeight;

// ---------------- 分类 ----------------

const CATEGORIES = [
	{ label: '全部', value: 'all' },
	{ label: '表单', value: 'form' },
	{ label: '筛选', value: 'filter' },
	{ label: '展示', value: 'display' },
	{ label: '操作', value: 'action' }
];

const category = ref('all');

function showGroup(key) {
	return category.value === 'all' || category.value === key;
}

// ---------------- 静态 demo 数据 ----------------

const inputText = ref('');
// 多行文本演示值：行内按换行完整展示，编辑走全屏编辑层并写回这里
const multilineValue = ref('第一行：拆下高压插头前先断电\n第二行：等待 5 分钟放电\n第三行：用万用表确认无残压');
const searchText = ref('');
const sliderValue = ref(40);
const sliderStepValue = ref(40);
const switchValue = ref(true);
const showcaseFiles = ref([]);
const imageFiles = ref([]);
const plainText = ref('编辑层大字号输入');
const chatText = ref('');
const segValue = ref('a');
// app-input 各档位演示值
const inlineInput = ref('');
const numText = ref('');
const pwdText = ref('');
const bioText = ref('');
const PICKER_OPTIONS = [
	{ value: 'a', label: '示例 A' },
	{ value: 'b', label: '示例 B' },
	{ value: 'c', label: '示例 C' }
];
const pickerValue = ref('a');
const pickerDate = ref('2026-12-01');
const pickerTime = ref('');
// 校验示例：故意留空 + 静态 error，展示必填星与行下红字
const pickerError = ref('');
const fieldDate = ref('2026-12-01');
const fieldDateTime = ref('');
const fieldTime = ref('');
const SEG_ITEMS = [
	{ label: '示例 A', value: 'a' },
	{ label: '示例 B', value: 'b' },
	{ label: '示例 C', value: 'c' }
];

const OPTION_ITEMS = [
	{ value: 'a', label: '选项 A' },
	{ value: 'b', label: '选项 B', desc: '带说明的选项' },
	{ value: 'c', label: '选项 C', disabled: true }
];
// 搜索选项演示：条目多一些才看得出 searchable 的过滤效果
const SEARCH_OPTIONS = [
	'宁德时代', '比亚迪', '国轩高科', '中创新航', '亿纬锂能',
	'欣旺达', '孚能科技', '瑞浦兰钧', '蜂巢能源', '力神电池'
].map((label, index) => ({ value: `s${index + 1}`, label }));
const singleValue = ref('a');
const multiValue = ref(['a']);
const deselectValue = ref('a');
// 胶囊单选组 / 竖排字段块演示值（选项复用 SEARCH_OPTIONS）
const chipValue = ref('s1');
const chipScrollValue = ref('s1');
const blockName = ref('');

// 选项值 → 展示文案（单选标量 / 多选数组都收），表单行只读值用
function optionLabels(value) {
	const pool = OPTION_ITEMS.concat(SEARCH_OPTIONS);
	const arr = Array.isArray(value) ? value : [value];
	return arr
		.map(v => {
			const hit = pool.find(item => item.value === v);
			return hit ? hit.label : v;
		})
		.join('、');
}

const chips = ref([
	{ key: 'brand', typeLabel: '品牌', label: '宁德时代' },
	{ key: 'system', typeLabel: '系统', label: '充电系统' }
]);

function removeChip(key) {
	chips.value = chips.value.filter(item => item.key !== key);
}

function addChip() {
	chips.value = chips.value.concat({
		key: `demo-${Date.now()}`,
		typeLabel: '示例',
		label: '新增条件'
	});
}

const FILTER_GROUPS = [
	{
		key: 'brand',
		label: '品牌',
		multiple: false,
		options: [
			{ value: 'catl', label: '宁德时代' },
			{ value: 'byd', label: '比亚迪' },
			{ value: 'gotion', label: '国轩高科' }
		]
	},
	{
		key: 'systems',
		label: '适用系统',
		multiple: true,
		options: [
			{ value: 'charge', label: '充电系统' },
			{ value: 'bms', label: 'BMS' },
			{ value: 'thermal', label: '热管理' }
		]
	}
];
const filterVisible = ref(false);
const filterModel = ref({ brand: 'catl', systems: ['charge'] });

function onFilterApply(value) {
	toast(`已应用：${JSON.stringify(value)}`);
}

function onFilterReset() {
	filterModel.value = {};
}

const SHEET_OPTIONS = [
	{ value: 'a', label: '选项 A' },
	{ value: 'b', label: '选项 B' },
	{ value: 'c', label: '选项 C' }
];
const sheetVisible = ref(false);
const sheetValue = ref('a');

function onSheetPick(value) {
	sheetValue.value = value;
	sheetVisible.value = false;
	toast(`已选择：${value}`);
}

// ---------------- 编辑层 ----------------

// 做成响应式：确认后把草稿写回条目，表单行跟着更新（演示「编辑 → 写回」闭环）
const DEMO_EDITORS = ref([
	{
		key: 'text',
		label: '单行文本',
		kind: 'text',
		title: '单行文本',
		value: '可编辑的单行文本',
		rule: '入场动画结束后聚焦；单行文本最多 40 字。'
	},
	{
		key: 'textarea',
		label: '多行文本',
		kind: 'textarea',
		title: '多行文本',
		value: '',
		rule: '多行控件走 app-input 默认变体，限高 200rpx，内部滚动。'
	},
	{
		key: 'options',
		label: '选项',
		kind: 'options',
		title: '选项',
		value: 'a',
		rule: '单选 / 双列；多选限数与搜索见下方两个示例。'
	},
	{
		key: 'optionsMulti',
		label: '多选选项',
		kind: 'optionsMulti',
		title: '多选选项',
		value: ['a'],
		rule: 'multiple + min=1 / max=3：超出 max 组件直接拦截；min 由页面保存时校验（试试清空后确认）。'
	},
	{
		key: 'optionsSearch',
		label: '搜索选项',
		kind: 'optionsSearch',
		title: '搜索选项',
		value: 's1',
		rule: 'searchable：搜索框在控件区顶部（不放进弹层，键盘不遮）；输入关键字过滤选项。'
	}
]);

const editorVisible = ref(false);
const editorRef = ref(null);
const editorKey = ref('');
const editorKind = ref('text');
const editorTitle = ref('');
const editorRule = ref('');
const editorDraft = ref('');
const editorError = ref('');

const editorAutoFocus = computed(
	() => editorKind.value === 'text' || editorKind.value === 'textarea'
);
const editorIsOptions = computed(() => editorKind.value.indexOf('options') === 0);

function openEditor(demo) {
	editorKey.value = demo.key;
	editorKind.value = demo.kind;
	editorTitle.value = demo.title;
	editorRule.value = demo.rule;
	editorError.value = '';
	editorDraft.value = demo.kind === 'textarea' ? multilineValue.value : demo.value || '';
	editorVisible.value = true;
}

function onEditorCancel() {
	editorError.value = '';
}

function onEditorConfirm() {
	const kind = editorKind.value;
	if (
		(kind === 'text' || kind === 'textarea') &&
		!String(editorDraft.value || '').trim()
	) {
		editorError.value = '请输入内容';
		return;
	}
	// min 约束由页面保存时校验（组件只拦 max）——fail-closed：不满足就不关层
	if (kind === 'optionsMulti' && (!editorDraft.value || !editorDraft.value.length)) {
		editorError.value = '至少选择 1 项（min 由页面保存时校验）';
		return;
	}
	if (kind === 'textarea') {
		multilineValue.value = editorDraft.value;
	} else {
		const item = DEMO_EDITORS.value.find(d => d.key === editorKey.value);
		if (item) item.value = editorDraft.value;
	}
	editorVisible.value = false;
	toast('已保存（演示）');
}

// ---------------- save 模式编辑层 ----------------

const saveEditorVisible = ref(false);
const saveEditorRef = ref(null);
const saveDraft = ref('');
const saveModeValue = ref('');

function openSaveEditor() {
	saveDraft.value = saveModeValue.value;
	saveEditorVisible.value = true;
}

// 模拟保存接口：800ms 后成功写回；空内容 reject → save-error，层保持打开
function demoSave() {
	return new Promise((resolve, reject) => {
		setTimeout(() => {
			const text = String(saveDraft.value || '').trim();
			if (!text) {
				reject(new Error('内容不能为空'));
				return;
			}
			saveModeValue.value = text;
			resolve();
		}, 800);
	});
}

function onSaveError(error) {
	toast((error && error.message) || '保存失败');
}

function onUploadError(payload) {
	if (payload && payload.message) toast(payload.message);
}

onBackPress(() => {
	if (editorRef.value && editorRef.value.handleBack && editorRef.value.handleBack()) return true;
	if (saveEditorRef.value && saveEditorRef.value.handleBack && saveEditorRef.value.handleBack()) return true;
	return false;
});

// ---------------- 其他交互 ----------------

const ENTRY_ITEMS = [
	{ key: 'one', label: '入口一', desc: '说明文字', icon: 'camera-fill', tone: 'blue' },
	{ key: 'two', label: '入口二', desc: '说明文字', icon: 'file-text', tone: 'amber' },
	{ key: 'three', label: '入口三', desc: '说明文字', icon: 'attach', tone: 'green' },
	{ key: 'four', label: '入口四', desc: '说明文字', icon: 'bookmark', tone: 'purple' }
];

function onEntryPick(item) {
	toast(`点击：${item.label}`);
}

// 加载更多可交互演示：每次 +4，满 12 转 finished（more-idle → more-finished 状态切换）
const demoMoreLoaded = ref(4);

function onDemoMore() {
	demoMoreLoaded.value = Math.min(12, demoMoreLoaded.value + 4);
	if (demoMoreLoaded.value >= 12) toast('已到底');
}

const btnLoading = ref(false);

function demoButtonLoading() {
	btnLoading.value = true;
	setTimeout(() => {
		btnLoading.value = false;
		toast('按钮 loading 结束');
	}, 800);
}

function onChatSend(value) {
	const text = String(value || '').trim();
	if (!text) {
		toast('先输入内容');
		return;
	}
	toast(`发送：${text}`);
	chatText.value = '';
}

function demoAlert() {
	alert({ title: '提示', content: '这是一个 alert 示例。' });
}

async function demoConfirm() {
	const ok = await confirm({
		title: '确认',
		content: '这是一个 confirm 示例。',
		confirmText: '确定',
		cancelText: '取消'
	});
	toast(ok ? '已确认' : '已取消');
}

function demoToast() {
	toast('这是一个 toast 示例');
}

async function demoLoading() {
	await withLoading(() => new Promise(resolve => setTimeout(resolve, 800)), '加载中');
	toast('加载完成');
}

onShareAppMessage(() => ({
	title: '组件演示',
	path: '/pages-sub/showcase/index'
}));
</script>

<style lang="scss" scoped>
.showcase__cats {
	margin-bottom: $sp-4;
}

.showcase__section {
	margin-bottom: $sp-4;
}

.showcase__note {
	display: block;
	margin-bottom: $sp-2;
	font-size: $fs-caption;
	line-height: 1.6;
	color: $text-sub;
}

.showcase__box {
	padding: $sp-3 $sp-4;
}

.showcase__form {
	padding: 0 $sp-4;
}

/* suffix 芯片与值之间留一档间距（芯片紧跟值会贴死） */
.showcase__row-chip {
	margin-left: $sp-2;
}

/* 值区插槽嵌输入框：MP 端组件宿主是真实节点，宽度要在宿主上给 */
.showcase__row-input {
	flex: 1;
	min-width: 0;
}

.showcase__composer {
	margin-bottom: $card-gap;
	padding: 0;
	overflow: hidden;
}

.showcase__plain-box {
	margin-top: $sp-2;
	padding: $sp-2 $sp-3;
	border: 1rpx dashed $border-color;
	border-radius: $rd-chip;
}



.showcase__btns {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	margin-bottom: $sp-2;
}

.showcase__btn-cell {
	margin: 0 $sp-2 $sp-2 0;
	display: flex;
	align-items: center;
}

.showcase__tall {
	margin-top: $sp-2;
}

.showcase__list {
	padding: $sp-3 $sp-4;
}

.showcase__label {
	display: block;
	margin-bottom: $sp-1;
	font-size: $fs-caption;
	color: $text-sub;
}

.showcase__pills {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
}

.showcase__switch-row {
	display: flex;
	align-items: center;
	justify-content: space-between;
}

.showcase__switch-row .showcase__label {
	margin-bottom: 0;
}

.showcase__icons {
	display: flex;
	align-items: center;
}

.showcase__icon-cell {
	margin-right: $sp-3;
	display: flex;
	align-items: center;
}

.showcase__link {
	display: inline-flex;
	align-items: center;
	color: $color-primary-dark;
	font-weight: $fw-medium;
}

.showcase__mt {
	margin-top: $sp-3;
}

.showcase__hint {
	display: block;
	margin-top: $sp-1;
	font-size: $fs-micro;
	color: $text-muted;
}

.showcase__error {
	display: block;
	margin-bottom: $sp-1;
	font-size: $fs-caption;
	line-height: 1.6;
	color: $color-danger;
}

.showcase__rule {
	display: block;
	font-size: $fs-caption;
	line-height: 1.6;
	color: $text-sub;
}
</style>