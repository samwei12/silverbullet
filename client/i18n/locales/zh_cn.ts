import type { LocaleBundle } from "./en.ts";

export const ZH_CN_BUNDLE: LocaleBundle = {
  messages: {
    // Common actions & states
    "common.ok": "确定",
    "common.okUpper": "确定",
    "common.cancel": "取消",
    "common.close": "关闭",
    "common.open": "打开",
    "common.copy": "复制",
    "common.copied": "已复制",
    "common.reset": "重置",
    "common.clear": "清除",
    "common.delete": "删除",
    "common.retry": "重试",
    "common.discard": "放弃更改",
    "common.loading": "加载中…",
    "common.saving": "保存中…",
    "common.all": "全部",
    "common.none": "无",
    "common.actions": "操作",
    "common.filter": "筛选",
    "common.noResults": "无匹配结果",
    "common.changed": "已修改",
    "common.changedTitle": "已偏离默认值，点击重置。",
    "common.resetToDefault": "恢复默认",
    "common.resetNamedToDefault": "将 {name} 恢复为默认值",
    "common.copyAsLua": "复制为 Lua",
    "common.copyAsMarkdown": "复制为 Markdown",
    "common.runCommand": "运行命令",
    "common.reload": "重新加载",
    "common.reEnable": "重新启用",
    "common.savedTo": "已保存至",
    "common.readOnlyFolder": "{folder}/ 当前为只读。",

    // Top bar & notifications
    "topBar.browseWithoutKeyboard": "无键盘浏览模式",
    "topBar.openMenu": "打开菜单",
    "topBar.dockOpen": "打开 {label}",
    "topBar.dockClose": "关闭 {label}",
    "topBar.progressTitle": "{type}进度：{percentage}%",
    "topBar.progressSync": "正在同步",
    "topBar.progressIndex": "正在索引",
    "topBar.progressRename": "正在重命名",
    "topBar.actionButtonMissingCallback":
      "操作按钮未指定 command 或 run() 回调",

    // Profile menu
    "profile.notSignedIn": "未登录",
    "profile.signIn": "登录",
    "profile.editProfile": "编辑资料",
    "profile.dashboard": "控制台",
    "profile.signOut": "退出登录",
    "profile.couldNotLogOut": "无法退出登录",
    "profile.forceLogout": "强制退出",

    // Modals & dialogs
    "modal.deviceCodeWithComplete":
      "点击「打开」并批准登录，确认页面显示以下验证码（在其他设备上可访问 {url} 并输入）：",
    "modal.deviceCodeBasic": "打开 {url} 并输入以下验证码：",
    "modal.copyCode": "复制验证码",
    "modal.waitingForApproval": "等待授权确认…",
    "modal.chooseVersionMine": "- 当前设备",
    "modal.chooseVersionTheirs": "+ 对端版本",
    "modal.iconPickerTitle": "图标",

    // Workbench tabs & shared
    "workbench.tab.Overview": "概览",
    "workbench.tab.Configuration": "设置",
    "workbench.tab.Data": "数据",
    "workbench.tab.Code": "代码",
    "workbench.tab.Libraries": "扩展库",
    "workbench.tab.Maintenance": "维护",
    "workbench.tab.Console": "控制台",

    // Configuration tab
    "config.sectionsLabel": "设置分区",
    "config.section.configuration": "配置项",
    "config.section.keyBindings": "快捷键",
    "config.filterOptions": "筛选设置项",
    "config.filterCommands": "筛选命令",
    "config.readOnlyNote": "当前空间为只读，无法在此修改配置项和快捷键。",
    "config.noOptionsMatch": "没有匹配的设置项。",
    "config.noCommandsMatch": "没有匹配的命令。",
    "config.configureManually": "请在 Library/Config 中手动配置",
    "config.optionOne": "{count} 项设置",
    "config.optionMany": "{count} 项设置",
    "config.commandOne": "{count} 条命令",
    "config.commandMany": "{count} 条命令",
    "config.modifiedCount": "已修改 {count} 项",
    "config.reboundCount": "已改键 {count} 条",
    "config.unsavedOne": "{count} 项更改尚未保存",
    "config.unsavedMany": "{count} 项更改尚未保存",
    "config.unsavedBlockSuffixOne": "；修复配置块后将自动保存。",
    "config.unsavedBlockSuffixMany": "；修复配置块后将自动保存。",
    "config.colorPickerLabel": "{label} 颜色选择器",
    "config.themeDefaultColor": "主题默认（{color}）",

    // Key bindings
    "keys.reset": "重置",
    "keys.removeBinding": "移除快捷键",
    "keys.removeBindingNamed": "移除快捷键 {binding}",
    "keys.recordNew": "为 {name} 录制新快捷键",
    "keys.recordHint": "点击后按下新快捷键",
    "keys.recordAlternate": "为 {name} 录制备用快捷键",
    "keys.addAlternate": "添加备用快捷键",
    "keys.recordingHint": "按 Enter 保存，Esc 取消，⌫ 撤销上一步按键。",
    "keys.pressKeys": "请按下快捷键…",
    "keys.chordThen": "然后",
    "keys.conflictUnreachable":
      "无法触发：{name}（{binding}）会先于后续按键生效。",
    "keys.conflictDuplicate": "已绑定给 {name}。请换一个按键，或按 Esc 取消。",
    "keys.conflictPrefix":
      "这是 {name}（{binding}）{more} 的前缀键，请继续按下后续按键。",
    "keys.conflictPrefixMore": "（另有 {count} 条）",
    "keys.invalidFirstKey":
      "快捷键必须以修饰键（Ctrl、Cmd、Alt 或 Mod）开头：已忽略 {key}。",

    // Font, theme, layout controls
    "font.group.sans": "无衬线",
    "font.group.serif": "衬线",
    "font.group.mono": "等宽",
    "font.custom": "自定义…",
    "font.customAria": "{label}，CSS font-family",
    "font.customPlaceholder": "例如 Georgia, serif",
    "theme.unsetLabel": "默认（跟随系统）",
    "theme.group.light": "浅色",
    "theme.group.dark": "深色",
    "theme.missingOption": "{name}（未安装）",
    "theme.deviceNote": "当前设备使用 {name}",
    "theme.deviceNotePreviewing": "当前设备使用 {name}，保存后将恢复使用",
    "theme.useSpaceDefault": "使用空间默认主题",
    "layout.slot.lhs": "左侧",
    "layout.slot.rhs": "右侧",
    "layout.slot.bhs": "底部",
    "layout.setElsewhere": "在 Library/Config 的自定义配置块中设置",
    "layout.useCurrent": "采用当前布局",
    "layout.widenHint": "加宽窗口后可捕获布局",

    // Workbench Overview
    "overview.loadFailed": "无法加载概览数据。",
    "overview.stillIndexing": "仍在索引中，统计数字会陆续更新。",
    "overview.pages": "页面",
    "overview.pagesThisMonth": "本月 +{count}",
    "overview.tasks": "任务",
    "overview.tasksOpen": "{count} 待办",
    "overview.tasksDone": "{count} 已完成",
    "overview.links": "链接",
    "overview.justNow": "刚刚",
    "overview.minAgo": "{count} 分钟前",
    "overview.hoursAgo": "{count} 小时前",
    "overview.daysAgo": "{count} 天前",
    "overview.showPagesInData": "在「数据」中查看页面",
    "overview.showOpenTasksInData": "在「数据」中查看待办任务",
    "overview.showDoneTasksInData": "在「数据」中查看已完成任务",
    "overview.showLinksInData": "在「数据」中查看链接",

    // Workbench Maintenance
    "maintenance.severity.all": "全部",
    "maintenance.severity.error": "错误",
    "maintenance.severity.warning": "警告",
    "maintenance.severity.info": "提示",
    "maintenance.group.broken": "失效链接",
    "maintenance.group.ambiguous": "歧义链接",
    "maintenance.group.scripts": "脚本与样式",
    "maintenance.group.conflicts": "合并冲突",
    "maintenance.group.deep": "全空间检查",
    "maintenance.copyMessage": "复制消息",
    "maintenance.reindexSpace": "重建空间索引",
    "maintenance.filterProblems": "筛选问题",
    "maintenance.showProblems": "显示问题",
    "maintenance.checkingSpace": "正在检查空间…",
    "maintenance.problemOne": "{count} 个问题",
    "maintenance.problemMany": "{count} 个问题",
    "maintenance.shownCount": "已显示 {count} 个",

    // Workbench Data
    "data.objects": "对象",
    "data.objectsTooltip": "浏览并查询对象",
    "data.schema": "结构",
    "data.schemaTooltip": "标签的属性定义",
    "data.builtInSchema": "内置结构",
    "data.schemaDefined": "已定义结构",
    "data.noSchema": "未定义结构",
    "data.resizeTagList": "调整标签列表宽度",
    "data.showTagSchema": "查看标签结构",
    "data.viewLabel": "视图",
    "data.tagLabel": "标签",
    "data.objectOne": "{count} 个对象",
    "data.objectMany": "{count} 个对象",
    "data.pinFailed": "无法固定 {name}：{message}",

    // Workbench Code
    "code.sectionsLabel": "代码分区",
    "code.spaceLua": "Space Lua",
    "code.spaceStyle": "Space Style",

    // Workbench Console
    "console.source.all": "全部",
    "console.source.lua": "Lua",
    "console.source.js": "JS",
    "console.source.plug": "Plug",
    "console.source.sw": "SW",
    "console.source.error": "错误",
    "console.filterLog": "筛选日志",
    "console.showEntriesFrom": "日志来源筛选",
    "console.contextLabel": "控制台上下文",
    "console.contextSpace": "空间",
    "console.contextPage": "当前页面：{page}",

    // Workbench Libraries prompts
    "libraries.promptInstallUri": "扩展库或插件 URI（https://… 或 github:…）：",
    "libraries.promptSavePlugPath": "插件保存路径：",
    "libraries.promptRepositoryUri": "仓库 URI：",
    "libraries.promptRepositoryPath": "安装到页面路径：",

    // Navigator chrome & menus
    "nav.tabsLabel": "标签页",
    "nav.segmentsLabel": "分段",
    "nav.create": "新建",
    "nav.createFolder": "新建文件夹",
    "nav.spaceTreeActions": "目录树操作",
    "nav.collapseAllFolders": "折叠所有文件夹",
    "nav.expandAllFolders": "展开所有文件夹",
    "nav.segmentUnavailable": "当前分组暂不可用",
    "nav.dropdownUnavailable": "当前选项暂不可用",
    "nav.moreMatchesOne": "还有 {count} 条匹配，请继续输入",
    "nav.moreMatchesMany": "还有 {count} 条匹配，请继续输入",
    "nav.uploadFailed": "上传失败：{error}",
    "nav.widgetActions": "组件操作",
    "nav.goToDefinition": "跳转到定义",
    "nav.dock.page-top": "页面顶部",
    "nav.dock.page-bottom": "页面底部",
    "nav.dock.lhs": "左侧边栏",
    "nav.dock.rhs": "右侧边栏",
    "nav.dock.bhs": "底部面板",
    "nav.dock.modal": "弹窗",
    "nav.dockMenuTitle": "当前位置：{dock}，点击切换显示位置",

    // Editor menus & floating toolbar
    "editor.formatting": "格式",
    "editor.addTag": "添加标签",
    "editor.setState": "设置状态",
    "editor.taskNotDone": "未完成",
    "editor.taskDone": "已完成",
    "editor.deleteFrontmatter": "删除 Frontmatter",
    "editor.deletePage": "删除页面",
    "editor.editSource": "编辑源码",
    "editor.showResult": "显示结果",
    "editor.editInWorkbench": "在工作台中编辑",
    "editor.bakeIntoPage": "写入当前页面",
    "editor.moveUp": "上移",
    "editor.moveDown": "下移",
    "editor.nothingAbove": "上方已无内容可上移",
    "editor.nothingBelow": "下方已无内容可下移",

    // System & sync notifications
    "notify.syncConflict": "{path} 存在同步冲突，请打开页面处理",
    "notify.suppressedDeletion": "已取消删除 {path}，该文件已在别处修改",
    "notify.writeRefusedUndone": "你对 {path} 仅有只读权限，本次更改已撤销",
    "notify.writeRefusedNotSaved":
      "你对 {path} 仅有只读权限，本次更改未保存到服务器",
    "notify.documentChangedReloading": "文档已在别处修改，正在重新加载",
    "notify.luaError": "Lua 错误：{message}",
    "notify.error": "错误：{message}",
    "notify.pageListFetchFailed": "无法直接获取页面列表。",
    "notify.anchorNotFound": "未找到锚点：${name}",
    "notify.duplicateAnchor": "锚点 ${name} 在多个页面中重复：{pages}",
    "notify.clientUpdateAvailable":
      "发现 SilverBullet 新版本客户端，重新加载即可更新。",
    "notify.scriptsDisabledOne": "已禁用 {count} 个 Lua 脚本：{names}",
    "notify.scriptsDisabledMany": "已禁用 {count} 个 Lua 脚本：{names}",
    "notify.snapshotCreated": "已创建快照",
    "notify.nothingToSnapshot": "没有可创建快照的内容",
    "confirm.resetAllViews":
      "将所有视图重置为当前空间的默认设置？你的自定义停靠位置、尺寸和开合状态都会被清除。",
  },

  configCategories: {
    Appearance: {
      label: "外观",
      description: "界面、编辑器与代码的语言、主题和字体设置。",
    },
    Editor: {
      label: "编辑器",
      description:
        "页面编辑器行为：括号补全、Wiki 链接显示、表情别名与编辑辅助功能。",
    },
    Layout: {
      label: "布局",
      description: "首次打开此空间时默认显示哪些侧边栏面板。",
    },
    "Smart Quotes": {
      label: "智能引号",
      description: "输入时将直引号自动替换为排版引号，并可自定义使用的字符。",
    },
    Sync: {
      label: "同步",
      description: "控制客户端与服务器之间页面和文档的同步方式。",
    },
    Indexing: {
      label: "索引",
      description: "选择将哪些内容（段落、列表项、任务）纳入查询索引。",
    },
    Query: {
      label: "查询",
      description: "配置查询中的字符串排序与比较规则（含按语言区域排序）。",
    },
    Capture: {
      label: "收集",
      description: "选择收到内部分享内容时可用的内置操作。",
    },
    Journal: {
      label: "日记",
      description: "配置内置的每日日记功能。",
    },
    Widgets: {
      label: "组件",
      description: "启用和配置内置组件（目录、反向引用等）。",
    },
    GitHub: {
      label: "GitHub",
      description: "GitHub 集成相关设置。",
    },
  },

  configOptions: {
    language: {
      label: "语言",
      description:
        "菜单、设置、对话框和通知的界面语言。选择「自动」时跟随浏览器语言。",
    },
    theme: {
      label: "主题",
      description:
        "此空间的默认主题。每台设备也可以通过「主题：选择」单独指定。",
    },
    accentColor: {
      label: "强调色",
      description:
        "用于链接、按钮、复选框和选中态的强调色，会覆盖主题默认色。支持任意 CSS 颜色值（如 #c2410c），留空则使用主题自带颜色。",
    },
    "fonts.editor": {
      label: "编辑器字体",
      description: "编辑器正文使用的字体：从列表选择，或输入 CSS font-family。",
    },
    "fonts.editorSize": {
      label: "编辑器字号",
      description: "编辑器正文字号（像素），标题与代码会按比例缩放。",
    },
    "fonts.code": {
      label: "代码字体",
      description: "代码块、Frontmatter、编辑中的表格与 Lua 表达式的等宽字体。",
    },
    shortWikiLinks: {
      label: "简短 Wiki 链接",
      description:
        "渲染 Wiki 链接时只显示最后一段，如 Person/John 显示为 John。",
    },
    "lint.inactiveBlocks": {
      label: "提示 Library/ 外的脚本",
      description:
        "对位于 Library/ 之外页面中的 space-lua 与 space-style 代码块发出警告（这些页面不会被加载）。",
    },
    linkWriteFormat: {
      label: "链接写入格式",
      description:
        "自动生成 Wiki 链接时的路径规则：shortest 在名称唯一时仅写页面名；shortest-suffix 写入能唯一标识的最短后缀；full-path 始终写完整路径。",
    },
    "liveEdit.frontmatter": {
      label: "以表单编辑 Frontmatter",
      description:
        "将页面 Frontmatter 显示为可编辑表单。关闭后显示为纯 YAML；标签自定义的 renderFrontmatter 仍会生效。",
    },
    "liveEdit.dataBlocks": {
      label: "以表单编辑数据块",
      description:
        "将数据块（```#tag 和 ```data）显示为可编辑表单。关闭后显示为纯 YAML；标签自定义的 renderDataBlock 或代码组件仍会生效。",
    },
    "markupBar.selectionBubble": {
      label: "选中文本时显示格式气泡（桌面端）",
      description: "在桌面端选中文字时显示快捷格式工具栏。",
    },
    "markupBar.lineHandle": {
      label: "在左侧留白显示 ⋮ 行操作按钮（桌面端）",
      description:
        "在桌面端文本行左侧显示 ⋮ 操作按钮。关闭后「添加标签」入口也会隐藏；组件仍保留自身的 ⋮ 菜单。",
    },
    "view.defaults": {
      label: "默认布局",
      description:
        "按视图名称保存的默认停靠与布局。摆好侧边栏后可点击「采用当前布局」。",
    },
    "smartQuotes.enabled": {
      label: "启用智能引号",
      description: "输入时自动将直引号替换为排版引号。",
    },
    "smartQuotes.double.left": {
      label: "左双引号",
      description: "左双引号字符。",
    },
    "smartQuotes.double.right": {
      label: "右双引号",
      description: "右双引号字符。",
    },
    "smartQuotes.single.left": {
      label: "左单引号",
      description: "左单引号字符。",
    },
    "smartQuotes.single.right": {
      label: "右单引号",
      description: "右单引号字符。",
    },
    "sync.documents": {
      label: "同步文档文件",
      description: "将非 Markdown 的文档文件从服务器同步到本地，以便离线访问。",
    },
    "index.paragraph.all": {
      label: "索引所有段落",
      description: "即使段落不含 #标签，也纳入索引。",
    },
    "index.item.all": {
      label: "索引所有列表项",
      description: "即使列表项不含 #标签，也纳入索引。",
    },
    "index.task.all": {
      label: "索引所有任务",
      description: "即使任务不含 #标签，也纳入索引。",
    },
    queryCollation: {
      label: "查询排序规则",
      description: "配置查询结果中的字符串排序方式。",
    },
    "queryCollation.enabled": {
      label: "启用区域排序",
      description: "使用语言区域排序规则，而不是简单的字符码点顺序。",
    },
    "queryCollation.locale": {
      label: "排序区域（Locale）",
      description: "用于指定排序规则的 BCP 47 语言标签。",
    },
    "capture.quickNote": {
      label: "保存为速记",
      description: "收到分享内容时提供「保存为速记」选项。",
    },
    "journal.enabled": {
      label: "启用日记",
      description: "启用内置的日记命令。",
    },
    "journal.template": {
      label: "日记模板页面",
      description: "新建日记时使用的模板页面名称。",
    },
    "journal.prefix": {
      label: "日记页面前缀",
      description:
        "新建日记的页面名前缀（如 Journal/ 会生成 Journal/2026-05-12）。若要归入文件夹，需以 / 结尾。",
    },
    "journal.tag": {
      label: "日记标签",
      description:
        "用于标记日记页面的标签，上一天/下一天与索引列表均依赖此标签。",
    },
    "std.widgets.toc.minHeaders": {
      label: "显示目录的最少标题数",
      description: "页面至少包含多少个标题时才渲染目录组件。",
    },
    "github.name": {
      label: "提交者姓名",
      description: "Git 提交记录使用的作者姓名。",
    },
    "github.email": {
      label: "提交者邮箱",
      description: "Git 提交记录使用的作者邮箱。",
    },
    "github.clientId": {
      label: "OAuth Client ID",
      description:
        "GitHub OAuth 应用的 Client ID（设备码登录），留空使用默认值。",
    },
    "github.token": {
      label: "GitHub Token",
      description: "GitHub API 个人访问令牌（可选，作为登录的替代方案）。",
    },
  },

  configEnumOptions: {
    "language:auto": "自动（跟随浏览器）",
    "language:en": "English",
    "language:zh-CN": "简体中文",
    "linkWriteFormat:shortest": "最短名称（shortest）",
    "linkWriteFormat:shortest-suffix": "最短后缀（shortest-suffix）",
    "linkWriteFormat:full-path": "完整路径（full-path）",
  },

  views: {
    "std.pages": {
      title: "页面",
      label: "打开",
      placeholder: "页面名称",
      helpText: "按 Shift-Enter 直接以此名称创建新页面。",
      segments: {
        Pages: { label: "页面", placeholder: "页面名称" },
        Documents: {
          label: "文档",
          placeholder: "文档名称",
          helpText: "按 Shift-Enter 直接以此名称创建新文档。",
        },
        Library: {
          label: "扩展库",
          placeholder: "Library 页面名称",
          helpText: "按 Shift-Enter 直接以此名称创建新的 Library 页面。",
        },
        All: { label: "全部", placeholder: "页面或文档" },
      },
    },
    "std.commands": {
      title: "命令",
      label: "运行",
      placeholder: "搜索命令（支持中英文）",
    },
    "std.tags": {
      title: "标签",
      label: "打开",
      placeholder: "标签",
    },
    "std.anchors": {
      title: "锚点",
      label: "打开",
      placeholder: "锚点",
    },
    "std.spaceTree": {
      title: "空间目录",
      label: "打开",
      placeholder: "页面或文档",
      segments: {
        Content: { label: "内容", placeholder: "页面或文档" },
        Library: {
          label: "扩展库",
          placeholder: "Library 页面或文档",
        },
        All: { label: "全部", placeholder: "页面或文档" },
      },
    },
    "std.workbench": {
      title: "工作台",
      segments: {
        Overview: { label: "概览" },
        Configuration: { label: "设置" },
        Data: { label: "数据" },
        Code: { label: "代码" },
        Libraries: { label: "扩展库" },
        Maintenance: { label: "维护" },
        Console: { label: "控制台" },
      },
    },
    "std.search": {
      title: "搜索",
      dropdown: {
        placeholder: "搜索模式",
        allLabel: "包含全部词",
        options: {
          "All words": "包含全部词",
          "Exact phrase": "精确短语",
          Semantic: "语义搜索",
        },
      },
      segments: {
        Content: { label: "内容" },
        Library: { label: "扩展库" },
        All: { label: "全部" },
      },
    },
    "std.pageHistory": { title: "页面历史" },
    "std.spaceLog": {
      title: "空间历史",
      placeholder: "搜索提交说明或作者",
    },
    "std.gitStatus": { title: "Git 状态" },
    "std.gitConflicts": { title: "Git 冲突" },
    "std.recentChanges": {
      title: "最近更改",
      placeholder: "按页面或作者筛选",
    },
  },

  viewActions: {
    "New page here": "在此新建页面",
    "New folder here": "在此新建文件夹",
    "Upload document here": "上传文档到此",
    Rename: "重命名",
    Delete: "删除",
    "Delete page": "删除页面",
    "Delete folder": "删除文件夹",
    "Move up": "上移",
    "Move down": "下移",
    "Reset order": "重置顺序",
    "Set icon": "设置图标",
    "Hide from tree": "在目录树中隐藏",
    "Unhide in tree": "在目录树中显示",
    "Sync now": "立即同步",
    "Review conflicts": "查看冲突",
  },

  actionButtons: {
    "Go to the index page": "返回首页",
    Search: "搜索",
    "Open page": "打开页面",
    "Run command": "运行命令",
    "Toggle the Workbench": "打开/关闭工作台",
    "Go back": "后退",
    "Go forward": "前进",
    Account: "账号",
  },

  markupButtons: {
    "Turn into bullet item": "转为无序列表",
    "Turn into numbered item": "转为有序列表",
    "Turn into task": "转为任务",
    Outdent: "减少缩进",
    Indent: "增加缩进",
    "Cycle task state": "切换任务状态",
    "Move up": "上移",
    "Move down": "下移",
    "Move section up": "上移章节",
    "Move section down": "下移章节",
    "Move row up": "上移一行",
    "Move row down": "下移一行",
    Tab: "Tab",
    "Shift-Tab": "Shift-Tab",
    "Link to page": "链接到页面",
    "Link to URL": "链接到网址",
    "Upload file": "上传文件",
    Bold: "加粗",
    Italic: "斜体",
    Code: "行内代码",
    Highlight: "高亮",
    Tag: "标签",
    "Slash command": "斜杠命令",
    Undo: "撤销",
    Redo: "重做",
    "Run command": "运行命令",
    "Add comment": "添加批注",
    "Heading 1": "一级标题",
    "Heading 2": "二级标题",
    "Heading 3": "三级标题",
    "Heading 4": "四级标题",
    "Normal text": "正文",
    "Remove all completed tasks": "移除所有已完成任务",
    Collapse: "折叠",
    Expand: "展开",
  },

  markupGroups: {
    Heading: "标题",
    "Turn into heading": "转换为标题",
  },

  codeMirrorPhrases: {
    next: "下一个",
    previous: "上一个",
    all: "全部",
    "match case": "区分大小写",
    regexp: "正则表达式",
    "by word": "全词匹配",
    replace: "替换",
    "replace all": "全部替换",
    close: "关闭",
    go: "跳转",
  },

  commandLabels: {
    // Palette & Configuration & Workbench
    "Open Command Palette": "打开命令面板",
    "Workbench: Toggle": "工作台：打开/关闭",
    "Configuration: Open": "设置：打开",
    "Configuration: Keyboard Shortcuts": "设置：快捷键",

    // Navigation
    "Navigate: Home": "导航：首页",
    "Navigate: Page Picker": "导航：打开页面",
    "Navigate: Document Picker": "导航：打开文档",
    "Navigate: Library Page Picker": "导航：打开扩展库页面",
    "Navigate: Anything Picker": "导航：打开页面或文档",
    "Navigate: Tag Picker": "导航：按标签浏览",
    "Navigate: Tree": "导航：空间目录树",
    "Navigate: Mentions": "导航：引用与提及",
    "Navigate: Related Pages": "导航：相关页面",
    "Navigate: Back in History": "导航：后退",
    "Navigate: Forward in History": "导航：前进",
    "Navigate: To Page": "导航：跳转到页面",
    "Navigate: To This Page": "导航：打开当前页面",
    "Navigate: To Line": "导航：跳转到指定行",
    "Navigate: To Position": "导航：跳转到指定位置",
    "Navigate: To URL": "导航：打开 URL",
    "Navigate: Center Cursor": "导航：光标居中",
    "Navigate: Copy Link To Current Position": "导航：复制当前位置链接",
    "Navigate: Copy Ref To Current Position": "导航：复制当前位置引用",
    "Navigate: Reset All Views": "导航：重置所有视图",
    "Navigate: Save Layout as Default": "导航：将当前布局设为默认",

    // Page & Document
    "Page: Delete": "页面：删除",
    "Page: Rename": "页面：重命名",
    "Page: Rename Linked Page": "页面：重命名链接目标页面",
    "Page: Copy": "页面：复制",
    "Page: Batch Rename Prefix": "页面：批量重命名前缀",
    "Page: Extract": "页面：提取选中内容为新页面",
    "Page: Create Under Cursor": "页面：在光标处创建页面",
    "Page: Set Icon": "页面：设置图标",
    "Document: Delete": "文档：删除",
    "Document: Rename Document": "文档：重命名",

    // Space & Search & Files
    "Space: Search": "空间：搜索",
    "Space: Reindex": "空间：重建索引",
    "File: Upload": "文件：上传",
    "File: Download": "文件：下载",
    "Sync: Space": "同步：整个空间",
    "Sync: File": "同步：当前文件",
    "Sync: Recover Stale Revision": "同步：恢复过期版本状态",

    // Client & Plugs & Libraries
    "Client: Reload UI": "客户端：重新加载界面",
    "Client: Wipe": "客户端：清空本地缓存",
    "Client: Logout": "客户端：退出登录",
    "Client: Version": "客户端：查看版本",
    "Plugs: Reload": "插件：重新加载",
    "Library: Manager": "扩展库：管理",
    "Library: Install": "扩展库：安装",
    "Library: Update": "扩展库：更新",
    "Library: Update All": "扩展库：全部更新",
    "Library: Add Repository": "扩展库：添加仓库",
    "Library: Update All Repositories": "扩展库：更新所有仓库",
    "Stats: Show": "统计：查看空间统计",
    "Graph: Explore": "图谱：探索",
    "Graph: Global Page Map": "图谱：全局页面关系图",

    // Editor
    "Editor: Find in Page": "编辑器：页内查找",
    "Editor: Undo": "编辑器：撤销",
    "Editor: Redo": "编辑器：重做",
    "Editor: Select All": "编辑器：全选",
    "Editor: Toggle Vim Mode": "编辑器：切换 Vim 模式",
    "Editor: Vim: Load Vim Config": "编辑器：重新加载 Vim 配置",
    "Editor: Toggle Markup Bar": "编辑器：切换格式工具栏",
    "Editor: Toggle Keyboard Bar": "编辑器：切换键盘辅助栏",
    "Editor: Toggle Markdown Syntax Rendering":
      "编辑器：切换 Markdown 实时渲染",
    "Editor: Toggle Read Only Mode": "编辑器：切换只读模式",
    "Editor: Toggle X-Ray": "编辑器：切换 X-Ray 视图",
    "Editor: New Window": "编辑器：在新窗口打开",
    "Editor: Indent": "编辑器：增加缩进",
    "Editor: Outdent": "编辑器：减少缩进",
    "Editor: Start Completion": "编辑器：触发补全",
    "Editor: Close Completion": "编辑器：关闭补全",

    // Theme, Task, Table, Comment, Journal
    "Theme: Select": "主题：选择",
    "Theme: Toggle Light/Dark": "主题：切换浅色/深色",
    "Task: Cycle State": "任务：切换状态",
    "Task: Remove Completed": "任务：移除已完成任务",
    "Table: Format": "表格：格式化",
    "Comment: Add": "批注：添加",
    "Comment: Selection": "批注：批注选中文本",
    "Mention: Sign": "提及：插入签名",
    "Journal: Today": "日记：今天",
    "Journal: Previous Day": "日记：前一天",
    "Journal: Next Day": "日记：后一天",
    "Journal: Picker": "日记：浏览列表",

    // Outline
    "Outline: Fold": "大纲：折叠",
    "Outline: Unfold": "大纲：展开",
    "Outline: Toggle Fold": "大纲：切换折叠",
    "Outline: Fold All": "大纲：全部折叠",
    "Outline: Unfold All": "大纲：全部展开",
    "Outline: Move Up": "大纲：上移",
    "Outline: Move Down": "大纲：下移",
    "Outline: Move Left": "大纲：减少缩进",
    "Outline: Move Right": "大纲：增加缩进",

    // Text formatting
    "Text: Bold": "文本：加粗",
    "Text: Italic": "文本：斜体",
    "Text: Code": "文本：行内代码",
    "Text: Strikethrough": "文本：删除线",
    "Text: Marker": "文本：高亮",
    "Text: Wiki Link": "文本：Wiki 链接",
    "Text: Link Selection": "文本：将选中文本转为链接",
    "Text: Quote Selection": "文本：设为引用",
    "Text: Listify Selection": "文本：设为无序列表",
    "Text: Number Listify Selection": "文本：设为有序列表",
    "Text: Taskify Line": "文本：设为任务",
    "Text: Heading 1": "文本：一级标题",
    "Text: Heading 2": "文本：二级标题",
    "Text: Heading 3": "文本：三级标题",
    "Text: Heading 4": "文本：四级标题",
    "Text: Normal Text": "文本：正文",

    // Revisions & Git
    "Revision: Page History": "版本：页面历史",
    "Revision: Space History": "版本：空间历史",
    "Revision: Recent Changes": "版本：最近更改",
    "Revision: Create snapshot": "版本：创建快照",
    "Git: Sync now": "Git：立即同步",
    "Git: View status": "Git：查看状态",
    "Git: Review conflicts": "Git：处理冲突",
  },

  knownMessages: {
    "Copy to page:": "复制到页面：",
    "Must provide a non-empty page name.": "请输入非空的页面名称。",
    "Page copied successfully": "页面已复制",
    "Prefix to rename:": "要重命名的前缀：",
    "New prefix:": "新前缀：",
    "Must provide a non-empty prefix.": "请输入非空的前缀。",
    "New page title:": "新页面标题：",
    "Are you sure you want to wipe the client? This will clean the local cache.":
      "确定要清空客户端吗？这将清除本地缓存。",
    "Move to position:": "跳转到位置：",
    "Must provide a position.": "请输入位置。",
    "Ref copied to clipboard": "引用已复制到剪贴板",
    "Link copied to clipboard": "链接已复制到剪贴板",
    "Move to line (and optionally column):": "跳转到行（可选列）：",
    "Must provide a line number.": "请输入行号。",
    "Could not parse line number in prompt": "无法解析输入的行号",
    "System and widgets reloaded!": "系统与组件已重新加载。",
    "Performing full page reindex...": "正在重建全部页面索引…",
    "Done with page index!": "页面索引重建完成。",
    "No task at cursor": "光标处没有任务",
    "Cannot move item further": "无法继续移动该项目",
    "Empty link, ignoring": "空链接，已忽略",
    "No page link under cursor": "光标处没有页面链接",
    "Upload canceled by user": "已取消上传",
  },

  knownPatterns: [
    {
      match: /^Are you sure you would like to delete (.+)\?$/,
      format: (name) => `确定要删除「${name}」吗？`,
    },
    {
      match: /^Rename (.+) to:$/,
      format: (name) => `将「${name}」重命名为：`,
    },
    {
      match: /^"(.+)" already exists, cannot copy to existing page\.$/,
      format: (name) => `「${name}」已存在，无法复制到已有页面。`,
    },
    {
      match: /^Empty page (.+) created\.$/,
      format: (name) => `已创建空白页面「${name}」。`,
    },
    {
      match: /^Uploaded (.+)$/,
      format: (name) => `已上传 ${name}`,
    },
    {
      match: /^Could not download (.+)$/,
      format: (name) => `无法下载 ${name}`,
    },
  ],
};
