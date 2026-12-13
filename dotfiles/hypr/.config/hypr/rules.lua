-- Window and workspace rules. When two rules match, the last one wins.
-- To find the class and title of a window: hyprctl clients
local colors = require("colors")
local scratchpads = require("scratchpads")

-- Apps that always open on the same workspace.
local APP_WORKSPACES = {
	{ class = "md\\.obsidian\\.Obsidian|obsidian", workspace = "1" },
	{ class = "brave-browser", workspace = "3" },
}

-- Windows drawn as black boxes in screenshots and screen sharing.
-- To hide another app, add its class.
local PRIVATE_CLASSES = {
	"hyprpolkitagent",
	"pinentry.*",
	"org\\.keepassxc\\.KeePassXC",
	"[Bb]itwarden",
}

-- Workspaces with a single window, not counting the scratchpad.
local SINGLE_WINDOW_WORKSPACES = { "w[tv1]s[false]", "f[1]s[false]" }

-- Title of the browser's floating video, in Spanish and English.
local PICTURE_IN_PICTURE = "(?i)(imagen en imagen|pantalla en pantalla|picture.in.picture)"

---- FIXES ----

hl.window_rule({
	name = "suppress-maximize-events",
	match = { class = ".*" },
	suppress_event = "maximize",
})

hl.window_rule({
	-- Fix some dragging issues with XWayland
	name = "fix-xwayland-drags",
	match = {
		class = "^$",
		title = "^$",
		xwayland = true,
		float = true,
		fullscreen = false,
		pin = false,
	},
	no_focus = true,
})

hl.window_rule({
	name = "move-hyprland-run",
	match = { class = "hyprland-run" },
	move = "20 monitor_h-120",
	float = true,
})

---- EVERY WINDOW ----

hl.window_rule({
	-- No lock, screen off or suspend while a window is fullscreen
	name = "fullscreen-stays-awake",
	match = { class = ".*" },
	idle_inhibit = "fullscreen",
})

hl.window_rule({
	name = "floating-border",
	match = { float = true, focus = true },
	border_color = colors.floating_border,
})

for i, workspace in ipairs(SINGLE_WINDOW_WORKSPACES) do
	hl.workspace_rule({ workspace = workspace, gaps_out = 0, gaps_in = 0 })
	hl.window_rule({
		name = "smart-gaps-" .. i,
		match = { float = false, workspace = workspace },
		border_size = 0,
		rounding = 0,
	})
end

---- APPS ----

for _, app in ipairs(APP_WORKSPACES) do
	hl.window_rule({
		name = "workspace-" .. app.workspace,
		match = { class = app.class },
		workspace = app.workspace,
	})
end

hl.window_rule({
	-- Also the window to choose files to upload or save. Videos have the same
	-- size and place, so they cover yazi until they are closed.
	name = "yazi",
	match = { class = "yazi|mpv" },
	float = true,
	center = true,
	size = { "monitor_w*0.7", "monitor_h*0.75" },
})

hl.window_rule({
	-- Clipboard history and the list of shortcuts
	name = "popup",
	match = { class = "popup" },
	float = true,
	center = true,
	size = { "monitor_w*0.55", "monitor_h*0.65" },
})

hl.window_rule({
	name = "screenshot-editor",
	match = { class = "satty|com\\.gabm\\.satty" },
	float = true,
	center = true,
})

for name, pad in pairs(scratchpads.list) do
	hl.window_rule({
		name = "scratchpad-" .. name,
		match = { class = pad.class },
		workspace = scratchpads.workspace(name),
		float = true,
		size = { "monitor_w*" .. pad.width, "monitor_h*" .. pad.height },
		move = {
			"(monitor_w-window_w)*0.5",
			pad.top and tostring(pad.top) or "(monitor_h-window_h)*0.5",
		},
	})
end

hl.window_rule({
	name = "picture-in-picture",
	match = { title = PICTURE_IN_PICTURE },
	workspace = "unset", -- Stay here instead of following the browser
	float = true,
	pin = true,
	size = { "monitor_w*0.28", "monitor_w*0.1575" }, -- 16:9
	move = { "monitor_w-window_w-20", "monitor_h-window_h-20" },
	keep_aspect_ratio = true,
	no_initial_focus = true,
})

---- DIALOGS ----

hl.window_rule({
	name = "file-dialogs",
	match = { class = "xdg-desktop-portal-gtk" },
	float = true,
	center = true,
	size = { "monitor_w*0.6", "monitor_h*0.7" },
})

hl.window_rule({
	name = "modal-dialogs",
	match = { modal = true },
	float = true,
	center = true,
})

hl.window_rule({
	name = "password-prompts",
	match = { class = "hyprpolkitagent|pinentry.*" },
	float = true,
	center = true,
	stay_focused = true,
	dim_around = true,
})

hl.window_rule({
	name = "private-windows",
	match = { class = table.concat(PRIVATE_CLASSES, "|") },
	no_screen_share = true,
})
