export const EN_MESSAGES = {
  // Common actions & states
  "common.ok": "Ok",
  "common.okUpper": "OK",
  "common.cancel": "Cancel",
  "common.close": "Close",
  "common.open": "Open",
  "common.copy": "Copy",
  "common.copied": "Copied",
  "common.reset": "Reset",
  "common.clear": "Clear",
  "common.delete": "Delete",
  "common.retry": "Retry",
  "common.discard": "Discard",
  "common.loading": "Loading…",
  "common.saving": "Saving…",
  "common.all": "All",
  "common.none": "none",
  "common.actions": "Actions",
  "common.filter": "Filter",
  "common.noResults": "No results",
  "common.changed": "Changed",
  "common.changedTitle": "Changed from the default. Click to reset.",
  "common.resetToDefault": "Reset to default",
  "common.resetNamedToDefault": "Reset {name} to its default",
  "common.copyAsLua": "Copy as Lua",
  "common.copyAsMarkdown": "Copy as Markdown",
  "common.runCommand": "Run command",
  "common.reload": "Reload",
  "common.reEnable": "Re-enable",
  "common.savedTo": "Saved to",
  "common.readOnlyFolder": "{folder}/ is read-only for you.",

  // Top bar & notifications
  "topBar.browseWithoutKeyboard": "Browse without keyboard",
  "topBar.openMenu": "Open Menu",
  "topBar.dockOpen": "Open {label}",
  "topBar.dockClose": "Close {label}",
  "topBar.progressTitle": "{type} progress: {percentage}%",
  "topBar.progressSync": "Syncing",
  "topBar.progressIndex": "Indexing",
  "topBar.progressRename": "Renaming",
  "topBar.actionButtonMissingCallback":
    "actionButton did not specify a command or run() callback",

  // Profile menu
  "profile.notSignedIn": "Not signed in",
  "profile.signIn": "Sign in",
  "profile.editProfile": "Edit profile",
  "profile.dashboard": "Dashboard",
  "profile.signOut": "Sign out",
  "profile.couldNotLogOut": "Could not log out",
  "profile.forceLogout": "Force logout",

  // Modals & dialogs
  "modal.deviceCodeWithComplete":
    "Click Open, approve the sign-in there, and check that it shows this code (on another device, go to {url} and enter it):",
  "modal.deviceCodeBasic": "Open {url} and enter this code:",
  "modal.copyCode": "Copy code",
  "modal.waitingForApproval": "Waiting for approval…",
  "modal.chooseVersionMine": "- this device",
  "modal.chooseVersionTheirs": "+ the other side",
  "modal.iconPickerTitle": "Icon",

  // Workbench tabs & shared
  "workbench.tab.Overview": "Overview",
  "workbench.tab.Configuration": "Configuration",
  "workbench.tab.Data": "Data",
  "workbench.tab.Code": "Code",
  "workbench.tab.Libraries": "Libraries",
  "workbench.tab.Maintenance": "Maintenance",
  "workbench.tab.Console": "Console",

  // Configuration tab
  "config.sectionsLabel": "Configuration sections",
  "config.section.configuration": "Configuration",
  "config.section.keyBindings": "Key bindings",
  "config.filterOptions": "Filter options",
  "config.filterCommands": "Filter commands",
  "config.readOnlyNote":
    "This space is read-only: configuration and key bindings can't be changed here.",
  "config.noOptionsMatch": "No options match.",
  "config.noCommandsMatch": "No commands match.",
  "config.configureManually": "Configure manually in Library/Config",
  "config.optionOne": "{count} option",
  "config.optionMany": "{count} options",
  "config.commandOne": "{count} command",
  "config.commandMany": "{count} commands",
  "config.modifiedCount": "{count} modified",
  "config.reboundCount": "{count} rebound",
  "config.unsavedOne": "{count} change isn't saved",
  "config.unsavedMany": "{count} changes aren't saved",
  "config.unsavedBlockSuffixOne": "; it will be once the block is fixed.",
  "config.unsavedBlockSuffixMany": "; they will be once the block is fixed.",
  "config.colorPickerLabel": "{label} picker",
  "config.themeDefaultColor": "Theme default ({color})",

  // Key bindings
  "keys.reset": "Reset",
  "keys.removeBinding": "Remove binding",
  "keys.removeBindingNamed": "Remove binding {binding}",
  "keys.recordNew": "Record a new binding for {name}",
  "keys.recordHint": "Click, then press the new keys",
  "keys.recordAlternate": "Record an alternate binding for {name}",
  "keys.addAlternate": "Add an alternate binding",
  "keys.recordingHint":
    "Enter to save the binding, Esc to cancel, ⌫ to undo a key.",
  "keys.pressKeys": "Press keys…",
  "keys.chordThen": "then",
  "keys.conflictUnreachable":
    "Unreachable: {name} ({binding}) fires before you can press more keys.",
  "keys.conflictDuplicate":
    "Already bound to {name}. Pick another key, or Esc to cancel.",
  "keys.conflictPrefix":
    "This is the start of {name} ({binding}){more}. Press another key to continue.",
  "keys.conflictPrefixMore": " (+{count} more)",
  "keys.invalidFirstKey":
    "Key bindings start with a modifier (Ctrl, Cmd, Alt or Mod): {key} ignored.",

  // Font, theme, layout controls
  "font.group.sans": "Sans",
  "font.group.serif": "Serif",
  "font.group.mono": "Mono",
  "font.custom": "Custom…",
  "font.customAria": "{label}, CSS font-family",
  "font.customPlaceholder": "e.g. Georgia, serif",
  "theme.unsetLabel": "Default (follows system)",
  "theme.group.light": "Light",
  "theme.group.dark": "Dark",
  "theme.missingOption": "{name} (not installed)",
  "theme.deviceNote": "This device uses {name}",
  "theme.deviceNotePreviewing":
    "This device uses {name} and returns to it after saving",
  "theme.useSpaceDefault": "Use space default",
  "layout.slot.lhs": "Left",
  "layout.slot.rhs": "Right",
  "layout.slot.bhs": "Bottom",
  "layout.setElsewhere": "Set in your own block of Library/Config",
  "layout.useCurrent": "Use current layout",
  "layout.widenHint": "Widen the window to capture a layout",

  // Workbench Overview
  "overview.loadFailed": "Couldn't load the overview.",
  "overview.stillIndexing": "Still indexing; counts will fill in.",
  "overview.pages": "Pages",
  "overview.pagesThisMonth": "+{count} this month",
  "overview.tasks": "Tasks",
  "overview.tasksOpen": "{count} open",
  "overview.tasksDone": "{count} done",
  "overview.links": "Links",
  "overview.justNow": "just now",
  "overview.minAgo": "{count} min ago",
  "overview.hoursAgo": "{count} h ago",
  "overview.daysAgo": "{count} d ago",
  "overview.showPagesInData": "Show pages in Data",
  "overview.showOpenTasksInData": "Show open tasks in Data",
  "overview.showDoneTasksInData": "Show done tasks in Data",
  "overview.showLinksInData": "Show links in Data",

  // Workbench Maintenance
  "maintenance.severity.all": "All",
  "maintenance.severity.error": "Errors",
  "maintenance.severity.warning": "Warnings",
  "maintenance.severity.info": "Info",
  "maintenance.group.broken": "Broken links",
  "maintenance.group.ambiguous": "Ambiguous links",
  "maintenance.group.scripts": "Scripts and styles",
  "maintenance.group.conflicts": "Merge conflicts",
  "maintenance.group.deep": "Space-wide lint",
  "maintenance.copyMessage": "Copy message",
  "maintenance.reindexSpace": "Reindex space",
  "maintenance.filterProblems": "Filter problems",
  "maintenance.showProblems": "Show problems",
  "maintenance.checkingSpace": "Checking the space…",
  "maintenance.problemOne": "{count} problem",
  "maintenance.problemMany": "{count} problems",
  "maintenance.shownCount": "{count} shown",

  // Workbench Data
  "data.objects": "Objects",
  "data.objectsTooltip": "Browse and query objects",
  "data.schema": "Schema",
  "data.schemaTooltip": "The tag's attributes",
  "data.builtInSchema": "built-in schema",
  "data.schemaDefined": "schema defined",
  "data.noSchema": "no schema",
  "data.resizeTagList": "Resize the tag list",
  "data.showTagSchema": "Show the tag's schema",
  "data.viewLabel": "View",
  "data.tagLabel": "Tag",
  "data.objectOne": "{count} object",
  "data.objectMany": "{count} objects",
  "data.pinFailed": "Couldn't pin {name}: {message}",

  // Workbench Code
  "code.sectionsLabel": "Code sections",
  "code.spaceLua": "Space Lua",
  "code.spaceStyle": "Space Style",

  // Workbench Console
  "console.source.all": "All",
  "console.source.lua": "Lua",
  "console.source.js": "JS",
  "console.source.plug": "Plug",
  "console.source.sw": "SW",
  "console.source.error": "Error",
  "console.filterLog": "Filter log",
  "console.showEntriesFrom": "Show entries from",
  "console.contextLabel": "Console context",
  "console.contextSpace": "Space",
  "console.contextPage": "Current page: {page}",

  // Workbench Libraries prompts
  "libraries.promptInstallUri": "Library or plug URI (https://… or github:…):",
  "libraries.promptSavePlugPath": "Save plug as (path):",
  "libraries.promptRepositoryUri": "Repository URI:",
  "libraries.promptRepositoryPath": "Install into (page path):",

  // Navigator chrome & menus
  "nav.tabsLabel": "Tabs",
  "nav.segmentsLabel": "Segments",
  "nav.create": "Create",
  "nav.createFolder": "Create folder",
  "nav.spaceTreeActions": "Space tree actions",
  "nav.collapseAllFolders": "Collapse all folders",
  "nav.expandAllFolders": "Expand all folders",
  "nav.segmentUnavailable": "This segment is unavailable right now",
  "nav.dropdownUnavailable": "This selection is unavailable right now",
  "nav.moreMatchesOne": "{count} more match — keep typing",
  "nav.moreMatchesMany": "{count} more matches — keep typing",
  "nav.uploadFailed": "Upload failed: {error}",
  "nav.widgetActions": "Widget actions",
  "nav.goToDefinition": "Go to definition",
  "nav.dock.page-top": "Top of page",
  "nav.dock.page-bottom": "Bottom of page",
  "nav.dock.lhs": "Left sidebar",
  "nav.dock.rhs": "Right sidebar",
  "nav.dock.bhs": "Bottom panel",
  "nav.dock.modal": "Modal window",
  "nav.dockMenuTitle": "Shown as: {dock}. Change placement",

  // Editor menus & floating toolbar
  "editor.formatting": "Formatting",
  "editor.addTag": "Add tag",
  "editor.setState": "Set state",
  "editor.taskNotDone": "Not done",
  "editor.taskDone": "Done",
  "editor.deleteFrontmatter": "Delete frontmatter",
  "editor.deletePage": "Delete page",
  "editor.editSource": "Edit source",
  "editor.showResult": "Show result",
  "editor.editInWorkbench": "Edit in Workbench",
  "editor.bakeIntoPage": "Bake into page",
  "editor.moveUp": "Move up",
  "editor.moveDown": "Move down",
  "editor.nothingAbove": "Nothing above to move past",
  "editor.nothingBelow": "Nothing below to move past",

  // System & sync notifications
  "notify.syncConflict": "Sync conflict in {path} — open the page to resolve",
  "notify.suppressedDeletion":
    "Deletion of {path} was suppressed — it was edited elsewhere",
  "notify.writeRefusedUndone":
    "You can only read {path}, so your change was undone",
  "notify.writeRefusedNotSaved":
    "You can only read {path}, so your change wasn't saved to the server",
  "notify.documentChangedReloading": "Document changed elsewhere, reloading",
  "notify.luaError": "Lua error: {message}",
  "notify.error": "Error: {message}",
  "notify.pageListFetchFailed": "Could not fetch page list directly.",
  "notify.anchorNotFound": "Anchor not found: ${name}",
  "notify.duplicateAnchor": "Duplicate anchor ${name} on pages: {pages}",
  "notify.clientUpdateAvailable":
    "A new version of SilverBullet client is available. Reload to update.",
  "notify.scriptsDisabledOne": "{count} Lua script disabled: {names}",
  "notify.scriptsDisabledMany": "{count} Lua scripts disabled: {names}",
  "notify.snapshotCreated": "Snapshot created",
  "notify.nothingToSnapshot": "Nothing to snapshot",
  "confirm.resetAllViews":
    "Reset every view to this space's defaults? Your own dock, size and open/closed choices will be forgotten.",
} as const;

export type TranslationKey = keyof typeof EN_MESSAGES;

export type ConfigCategoryEntry = {
  label: string;
  description?: string;
};

export type ConfigOptionEntry = {
  label: string;
  description?: string;
};

export type ViewTranslationEntry = {
  title?: string;
  label?: string;
  placeholder?: string;
  helpText?: string;
  emptyText?: string;
  segments?: Record<
    string,
    { label: string; placeholder?: string; helpText?: string }
  >;
  dropdown?: {
    placeholder?: string;
    allLabel?: string;
    options?: Record<string, string>;
  };
};

export type KnownMessagePattern = {
  /** Regex matching the exact upstream English message. */
  match: RegExp;
  /** Builds the localized message from regex capture groups. */
  format: (...groups: string[]) => string;
};

export type LocaleBundle = {
  messages: Record<TranslationKey, string>;
  configCategories: Record<string, ConfigCategoryEntry>;
  configOptions: Record<string, ConfigOptionEntry>;
  configEnumOptions: Record<string, string>;
  views: Record<string, ViewTranslationEntry>;
  viewActions: Record<string, string>;
  actionButtons: Record<string, string>;
  markupButtons: Record<string, string>;
  markupGroups: Record<string, string>;
  codeMirrorPhrases: Record<string, string>;
  commandLabels: Record<string, string>;
  knownMessages: Record<string, string>;
  knownPatterns: KnownMessagePattern[];
};

export const EN_BUNDLE: LocaleBundle = {
  messages: EN_MESSAGES,
  configCategories: {
    Appearance: {
      label: "Appearance",
      description: "Theme and fonts for the interface, the editor and code.",
    },
    Editor: {
      label: "Editor",
      description:
        "Behavior of the page editor: brackets, wiki link rendering, emoji aliases, and similar editing affordances.",
    },
    Layout: {
      label: "Layout",
      description:
        "Which side panels people see the first time they open this space.",
    },
    "Smart Quotes": {
      label: "Smart Quotes",
      description:
        "Replace straight quotes with typographic ones as you type, and pick which characters are used.",
    },
    Sync: {
      label: "Sync",
      description:
        "Control how this client synchronizes pages and documents with the server.",
    },
    Indexing: {
      label: "Indexing",
      description:
        "Choose which kinds of content (paragraphs, items, tasks) are indexed for queries.",
    },
    Query: {
      label: "Query",
      description:
        "Configure how queries collate and compare strings, including locale-aware sorting.",
    },
    Capture: {
      label: "Capture",
      description: "Choose the built-in actions available for incoming shares.",
    },
    Journal: {
      label: "Journal",
      description: "Configure the built-in daily journal feature.",
    },
    Widgets: {
      label: "Widgets",
      description:
        "Enable and configure built-in widgets (table of contents, linked mentions, etc.)",
    },
    GitHub: {
      label: "GitHub",
      description: "GitHub integration settings",
    },
  },
  configOptions: {
    language: {
      label: "Language",
      description:
        "Interface language for menus, settings, dialogs, and notifications. 'auto' follows your browser language.",
    },
    theme: {
      label: "Theme",
      description:
        "Theme for everyone using this space. Each device can pick its own with Theme: Select",
    },
    accentColor: {
      label: "Accent color",
      description:
        "Accent color for links, buttons, checkboxes and selections, on top of the theme's. Any CSS color, such as #c2410c. Leave empty for the theme's own.",
    },
    "fonts.editor": {
      label: "Editor font",
      description:
        "Font for page text in the editor: a font from the list, or a CSS font-family",
    },
    "fonts.editorSize": {
      label: "Editor font size",
      description:
        "Size of page text in the editor, in pixels; headings and code scale with it",
    },
    "fonts.code": {
      label: "Code font",
      description:
        "Monospace font for code, frontmatter, tables being edited and Lua expressions",
    },
    shortWikiLinks: {
      label: "Short wiki links",
      description:
        "Render wiki links to just the last segment, e.g. Person/John becomes John",
    },
    "lint.inactiveBlocks": {
      label: "Warn about scripts outside Library/",
      description:
        "Warn about space-lua and space-style blocks on pages outside Library/, where they are not loaded",
    },
    linkWriteFormat: {
      label: "Link write format",
      description:
        "How SilverBullet writes wiki links it generates: 'shortest' uses the bare page name when that name is unique in the space and the full path when it is not, 'shortest-suffix' writes the shortest path suffix that still uniquely identifies the page instead of the full path, 'full-path' always writes the full path",
    },
    "liveEdit.frontmatter": {
      label: "Edit frontmatter as a form",
      description:
        "Show page frontmatter as an editable form. When off, frontmatter is plain YAML; a tag's own renderFrontmatter still applies",
    },
    "liveEdit.dataBlocks": {
      label: "Edit data blocks as a form",
      description:
        "Show data blocks (```#tag and ```data) as editable forms. When off, they are plain YAML; a tag's own renderDataBlock or a code widget still applies",
    },
    "markupBar.selectionBubble": {
      label: "Show a formatting bubble over selected text (desktop)",
      description: "Show a formatting bubble over selected text (desktop)",
    },
    "markupBar.lineHandle": {
      label: "Show the ⋮ line actions handle in the left margin (desktop)",
      description:
        "Show the ⋮ line actions handle beside lines of text in the left margin (desktop). When off, its Add tag entry goes too; widgets keep their ⋮ menu",
    },
    "view.defaults": {
      label: "Default layout",
      description:
        "Per-view presentation defaults, keyed by view name. Arrange the side panels the way you want them, then use the current layout.",
    },
    "smartQuotes.enabled": {
      label: "Enable smart quotes",
      description: "Indicates whether smart quotes are enabled",
    },
    "smartQuotes.double.left": {
      label: "Double quote left",
      description: "Character for the left double quote",
    },
    "smartQuotes.double.right": {
      label: "Double quote right",
      description: "Character for the right double quote",
    },
    "smartQuotes.single.left": {
      label: "Single quote left",
      description: "Character for the left single quote",
    },
    "smartQuotes.single.right": {
      label: "Single quote right",
      description: "Character for the right single quote",
    },
    "sync.documents": {
      label: "Sync documents",
      description:
        "Sync document files (non-markdown) locally from the server. Allows access to document files while offline.",
    },
    "index.paragraph.all": {
      label: "Index all paragraphs",
      description: "Index paragraphs without a hashtag",
    },
    "index.item.all": {
      label: "Index all items",
      description: "Index items without a hashtag",
    },
    "index.task.all": {
      label: "Index all tasks",
      description: "Index tasks without a hashtag",
    },
    queryCollation: {
      label: "Query collation",
      description: "Configure string ordering in queries",
    },
    "queryCollation.enabled": {
      label: "Enable collation",
      description:
        "Indicates whether string collation should be used instead of simple codepoint ordering",
    },
    "queryCollation.locale": {
      label: "Locale",
      description: "Language tag to specify sorting rules (from BCP 47)",
    },
    "capture.quickNote": {
      label: "Save as Quick Note",
      description: "Offer Save as Quick Note when a share arrives",
    },
    "journal.enabled": {
      label: "Enable journal",
      description: "Enable the built-in Journal commands",
    },
    "journal.template": {
      label: "Journal template page",
      description: "Page name to use as the template for new journal entries",
    },
    "journal.prefix": {
      label: "Journal page prefix",
      description:
        "Page-name prefix for new journal entries (e.g. 'Journal/' yields 'Journal/2026-05-12'). Must end with '/' to group under a folder.",
    },
    "journal.tag": {
      label: "Journal tag",
      description:
        "Tag used to mark journal pages. Prev/Next and the index-page section both key off this tag.",
    },
    "std.widgets.toc.minHeaders": {
      label: "Minimum headers for TOC",
      description:
        "Minimum number of headers required before rendering a table of contents at all.",
    },
    "github.name": {
      label: "Author name",
      description: "Author name for Git commits",
    },
    "github.email": {
      label: "Author email",
      description: "Author email for Git commits",
    },
    "github.clientId": {
      label: "OAuth client ID",
      description:
        "Client ID of a GitHub OAuth app (device flow), overrides the default",
    },
    "github.token": {
      label: "GitHub token",
      description:
        "Personal access token for GitHub API (optional alternative to signing in)",
    },
  },
  configEnumOptions: {
    "language:auto": "Auto (browser)",
    "language:en": "English",
    "language:zh-CN": "简体中文 (zh-CN)",
    "linkWriteFormat:shortest": "shortest",
    "linkWriteFormat:shortest-suffix": "shortest-suffix",
    "linkWriteFormat:full-path": "full-path",
  },
  views: {
    "std.pages": {
      title: "Pages",
      label: "Open",
      placeholder: "Page",
      helpText: "Press Shift-Enter to create a new page with this exact name.",
      segments: {
        Pages: { label: "Pages", placeholder: "Page" },
        Documents: {
          label: "Documents",
          placeholder: "Document",
          helpText:
            "Press Shift-Enter to create a new document with this exact name.",
        },
        Library: {
          label: "Library",
          placeholder: "Library page",
          helpText:
            "Press Shift-Enter to create a new Library page with this exact name.",
        },
        All: { label: "All", placeholder: "Page or document" },
      },
    },
    "std.commands": {
      title: "Commands",
      label: "Run",
      placeholder: "Command",
    },
    "std.tags": {
      title: "Tags",
      label: "Open",
      placeholder: "Tag",
    },
    "std.anchors": {
      title: "Anchors",
      label: "Open",
      placeholder: "Anchor",
    },
    "std.spaceTree": {
      title: "Space",
      label: "Open",
      placeholder: "Page or document",
      segments: {
        Content: { label: "Content", placeholder: "Page or document" },
        Library: {
          label: "Library",
          placeholder: "Library page or document",
        },
        All: { label: "All", placeholder: "Page or document" },
      },
    },
    "std.workbench": {
      title: "Workbench",
      segments: {
        Overview: { label: "Overview" },
        Configuration: { label: "Configuration" },
        Data: { label: "Data" },
        Code: { label: "Code" },
        Libraries: { label: "Libraries" },
        Maintenance: { label: "Maintenance" },
        Console: { label: "Console" },
      },
    },
    "std.search": {
      title: "Search",
      dropdown: {
        placeholder: "Search mode",
        allLabel: "All words",
        options: {
          "All words": "All words",
          "Exact phrase": "Exact phrase",
          Semantic: "Semantic",
        },
      },
      segments: {
        Content: { label: "Content" },
        Library: { label: "Library" },
        All: { label: "All" },
      },
    },
    "std.pageHistory": { title: "Page History" },
    "std.spaceLog": {
      title: "Space History",
      placeholder: "Search commit message or author",
    },
    "std.gitStatus": { title: "Git status" },
    "std.gitConflicts": { title: "Git conflicts" },
    "std.recentChanges": {
      title: "Recent Changes",
      placeholder: "Filter by page or person",
    },
  },
  viewActions: {
    "New page here": "New page here",
    "New folder here": "New folder here",
    "Upload document here": "Upload document here",
    Rename: "Rename",
    Delete: "Delete",
    "Delete page": "Delete page",
    "Delete folder": "Delete folder",
    "Move up": "Move up",
    "Move down": "Move down",
    "Reset order": "Reset order",
    "Set icon": "Set icon",
    "Hide from tree": "Hide from tree",
    "Unhide in tree": "Unhide in tree",
    "Sync now": "Sync now",
    "Review conflicts": "Review conflicts",
  },
  actionButtons: {
    "Go to the index page": "Go to the index page",
    Search: "Search",
    "Open page": "Open page",
    "Run command": "Run command",
    "Toggle the Workbench": "Toggle the Workbench",
    "Go back": "Go back",
    "Go forward": "Go forward",
    Account: "Account",
  },
  markupButtons: {
    "Turn into bullet item": "Turn into bullet item",
    "Turn into numbered item": "Turn into numbered item",
    "Turn into task": "Turn into task",
    Outdent: "Outdent",
    Indent: "Indent",
    "Cycle task state": "Cycle task state",
    "Move up": "Move up",
    "Move down": "Move down",
    "Move section up": "Move section up",
    "Move section down": "Move section down",
    "Move row up": "Move row up",
    "Move row down": "Move row down",
    Tab: "Tab",
    "Shift-Tab": "Shift-Tab",
    "Link to page": "Link to page",
    "Link to URL": "Link to URL",
    "Upload file": "Upload file",
    Bold: "Bold",
    Italic: "Italic",
    Code: "Code",
    Highlight: "Highlight",
    Tag: "Tag",
    "Slash command": "Slash command",
    Undo: "Undo",
    Redo: "Redo",
    "Run command": "Run command",
    "Add comment": "Add comment",
    "Heading 1": "Heading 1",
    "Heading 2": "Heading 2",
    "Heading 3": "Heading 3",
    "Heading 4": "Heading 4",
    "Normal text": "Normal text",
    "Remove all completed tasks": "Remove all completed tasks",
    Collapse: "Collapse",
    Expand: "Expand",
  },
  markupGroups: {
    Heading: "Heading",
    "Turn into heading": "Turn into heading",
  },
  // CodeMirror labels its find bar in lowercase ("next", "match case"); every
  // other button and label in SilverBullet is sentence case.
  codeMirrorPhrases: {
    next: "Next",
    previous: "Previous",
    all: "All",
    "match case": "Match case",
    regexp: "Regexp",
    "by word": "Whole word",
    replace: "Replace",
    "replace all": "Replace all",
    close: "Close",
    go: "Go",
  },
  commandLabels: {},
  knownMessages: {},
  knownPatterns: [],
};
