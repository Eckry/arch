-- Keyboard shortcuts. The description is the text shown by the cheat sheet
-- (SUPER + I), so a shortcut without one is hidden there.
local scratchpads = require("scratchpads")

local MOD = "SUPER"
local BIN = "~/.local/bin/"
local RESIZE_STEP = 40

local run = hl.dsp.exec_cmd

local function bind(keys, description, action, options)
	options = options or {}
	options.description = description
	hl.bind(keys, action, options)
end

-- A small floating terminal that runs one of the scripts in ~/.local/bin.
local function popup(script)
	return run("kitty --class popup -o confirm_os_window_close=0 -e " .. BIN .. script)
end

local function scratchpad(name)
	return function()
		scratchpads.toggle(name)
	end
end

---- APPS ----

bind(MOD .. " + RETURN", "Terminal", run("kitty"))
bind(MOD .. " + R", "App launcher", run("hyprlauncher"))
bind(MOD .. " + B", "Browser", run("brave"))
bind(MOD .. " + E", "Files", run("kitty --class yazi -e yazi"))
bind(MOD .. " + N", "Obsidian", run("obsidian"))
bind(MOD .. " + C", "Clipboard history", popup("clipboard-menu"))
bind(MOD .. " + I", "This list of shortcuts", popup("keybinds"))

---- SCRATCHPADS ----

bind(MOD .. " + S", "Dropdown terminal", scratchpad("terminal"))
bind(MOD .. " + A", "Music", scratchpad("music"))
bind(MOD .. " + D", "Quick note", scratchpad("note"))
bind(MOD .. " + X", "Calculator", scratchpad("calculator"))
bind("XF86Calculator", nil, scratchpad("calculator"))
bind(
	MOD .. " + SHIFT + S",
	"Hide the window with the dropdown terminal",
	hl.dsp.window.move({ workspace = scratchpads.workspace("terminal") })
)

---- WINDOWS ----

bind(MOD .. " + Q", "Close the window", hl.dsp.window.close())
bind(MOD .. " + F", "Fullscreen", hl.dsp.window.fullscreen({ mode = "fullscreen", action = "toggle" }))
bind(MOD .. " + V", "Float or tile the window", hl.dsp.window.float({ action = "toggle" }))
bind(MOD .. " + T", "Split side by side or stacked", hl.dsp.layout("togglesplit"))
bind(MOD .. " + P", "Keep the window's own size in its tile", hl.dsp.window.pseudo())
bind(MOD .. " + Z", "Resize mode: h j k l, then Escape", function()
	hl.notification.create({ text = "Resize: h j k l, Escape to finish", timeout = 2500, icon = "info" })
	hl.dispatch(hl.dsp.submap("resize"))
end)
bind(MOD .. " + mouse:272", "Move the window", hl.dsp.window.drag(), { mouse = true })
bind(MOD .. " + mouse:273", "Resize the window", hl.dsp.window.resize(), { mouse = true })

local DIRECTIONS = {
	{ key = "h", arrow = "left", x = -1, y = 0 },
	{ key = "j", arrow = "down", x = 0, y = 1 },
	{ key = "k", arrow = "up", x = 0, y = -1 },
	{ key = "l", arrow = "right", x = 1, y = 0 },
}

for _, direction in ipairs(DIRECTIONS) do
	bind(
		MOD .. " + " .. direction.key,
		"Focus the window: " .. direction.arrow,
		hl.dsp.focus({ direction = direction.arrow })
	)
end

hl.define_submap("resize", function()
	for _, direction in ipairs(DIRECTIONS) do
		local resize =
			hl.dsp.window.resize({ x = direction.x * RESIZE_STEP, y = direction.y * RESIZE_STEP, relative = true })
		for _, key in ipairs({ direction.key, direction.arrow }) do
			bind(key, nil, resize, { repeating = true })
		end
	end
	for _, key in ipairs({ "Escape", "Return", MOD .. " + Z" }) do
		bind(key, nil, hl.dsp.submap("reset"))
	end
end)

---- WORKSPACES ----

for i = 1, 10 do
	local key = i % 10 -- 10 maps to key 0
	-- One line in the cheat sheet is enough for the ten keys.
	local first = i == 1
	bind(MOD .. " + " .. key, first and "Go to workspace 1 (same for 2 to 0)" or nil, hl.dsp.focus({ workspace = i }))
	bind(
		MOD .. " + SHIFT + " .. key,
		first and "Move the window to workspace 1 (same for 2 to 0)" or nil,
		hl.dsp.window.move({ workspace = i })
	)
end
bind(MOD .. " + mouse_down", "Next workspace", hl.dsp.focus({ workspace = "e+1" }))
bind(MOD .. " + mouse_up", "Previous workspace", hl.dsp.focus({ workspace = "e-1" }))

---- SCREEN ----

bind("Print", "Screenshot: area", run(BIN .. "screenshot region"))
bind("SHIFT + Print", "Screenshot: whole screen", run(BIN .. "screenshot screen"))
bind(MOD .. " + Print", "Screenshot: draw on it", run(BIN .. "screenshot edit"))
bind("CTRL + Print", "Copy the text in an area", run(BIN .. "screen-text"))
bind(MOD .. " + SHIFT + Print", "Record an area: start or stop", run(BIN .. "screen-record region"))
bind(MOD .. " + CTRL + Print", "Record the whole screen: start or stop", run(BIN .. "screen-record screen"))
bind(MOD .. " + SHIFT + C", "Copy a color from the screen", run("hyprpicker --autocopy --notify"))

---- SESSION ----

bind(MOD .. " + Escape", "Lock", run("pidof hyprlock || hyprlock"))
bind(
	MOD .. " + M",
	"Log out",
	run("command -v hyprshutdown >/dev/null 2>&1 && hyprshutdown || hyprctl dispatch 'hl.dsp.exit()'")
)

---- MEDIA KEYS ----

local HELD = { locked = true, repeating = true }
local PRESSED = { locked = true }

local MEDIA_KEYS = {
	{ "AudioRaiseVolume", "wpctl set-volume -l 1 @DEFAULT_AUDIO_SINK@ 5%+", HELD },
	{ "AudioLowerVolume", "wpctl set-volume @DEFAULT_AUDIO_SINK@ 5%-", HELD },
	{ "AudioMute", "wpctl set-mute @DEFAULT_AUDIO_SINK@ toggle", HELD },
	{ "AudioMicMute", "wpctl set-mute @DEFAULT_AUDIO_SOURCE@ toggle", HELD },
	{ "MonBrightnessUp", "brightnessctl -e4 -n2 set 5%+", HELD },
	{ "MonBrightnessDown", "brightnessctl -e4 -n2 set 5%-", HELD },
	{ "AudioNext", "playerctl next", PRESSED },
	{ "AudioPause", "playerctl play-pause", PRESSED },
	{ "AudioPlay", "playerctl play-pause", PRESSED },
	{ "AudioPrev", "playerctl previous", PRESSED },
}

for _, media in ipairs(MEDIA_KEYS) do
	hl.bind("XF86" .. media[1], run(media[2]), media[3])
end
