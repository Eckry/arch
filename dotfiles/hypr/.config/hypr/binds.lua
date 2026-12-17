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

-- Opens or closes one of the bar's menus (see lib/panels.ts in the AGS config).
local function panel(name)
	return run("ags request toggle " .. name)
end

---- APPS ----

bind(MOD .. " + RETURN", "Terminal", run("kitty"))
bind(MOD .. " + R", "Abrir una app", run("hyprlauncher"))
bind(MOD .. " + B", "Navegador", run("brave"))
bind(MOD .. " + E", "Archivos", run("kitty --class yazi -e yazi"))
bind(MOD .. " + N", "Obsidian", run("obsidian"))
bind(MOD .. " + C", "Historial del portapapeles", popup("clipboard-menu"))
bind(MOD .. " + I", "Esta lista de atajos", popup("keybinds"))

---- BAR ----

bind(MOD .. " + W", "Wi-Fi, Bluetooth y sonido", panel("quick-settings"))
bind(MOD .. " + SHIFT + N", "Notificaciones", panel("notifications"))
bind(MOD .. " + SHIFT + A", "Música: controles", panel("media"))
bind(MOD .. " + SHIFT + B", "Batería y modo de energía", panel("energy"))
bind(MOD .. " + SHIFT + D", "Calendario", panel("calendar"))
bind(MOD .. " + SHIFT + Escape", "Apagar, reiniciar o suspender", panel("power"))

---- SCRATCHPADS ----

bind(MOD .. " + S", "Terminal desplegable", scratchpad("terminal"))
bind(MOD .. " + A", "Música", scratchpad("music"))
bind(MOD .. " + D", "Nota rápida", scratchpad("note"))
bind(MOD .. " + X", "Calculadora", scratchpad("calculator"))
bind("XF86Calculator", nil, scratchpad("calculator"))
bind(
	MOD .. " + SHIFT + S",
	"Esconder la ventana en la terminal desplegable",
	hl.dsp.window.move({ workspace = scratchpads.workspace("terminal") })
)

---- WINDOWS ----

bind(MOD .. " + Q", "Cerrar la ventana", hl.dsp.window.close())
bind(MOD .. " + F", "Pantalla completa", hl.dsp.window.fullscreen({ mode = "fullscreen", action = "toggle" }))
bind(MOD .. " + V", "Ventana flotante o en mosaico", hl.dsp.window.float({ action = "toggle" }))
bind(MOD .. " + T", "Dividir lado a lado o apilado", hl.dsp.layout("togglesplit"))
bind(MOD .. " + P", "Mantener el tamaño propio de la ventana", hl.dsp.window.pseudo())
bind(MOD .. " + Z", "Modo redimensionar: h j k l, luego Escape", function()
	hl.notification.create({ text = "Redimensionar: h j k l, Escape para terminar", timeout = 2500, icon = "info" })
	hl.dispatch(hl.dsp.submap("resize"))
end)
bind(MOD .. " + mouse:272", "Mover la ventana", hl.dsp.window.drag(), { mouse = true })
bind(MOD .. " + mouse:273", "Redimensionar la ventana", hl.dsp.window.resize(), { mouse = true })

local DIRECTIONS = {
	{ key = "h", arrow = "left", name = "izquierda", x = -1, y = 0 },
	{ key = "j", arrow = "down", name = "abajo", x = 0, y = 1 },
	{ key = "k", arrow = "up", name = "arriba", x = 0, y = -1 },
	{ key = "l", arrow = "right", name = "derecha", x = 1, y = 0 },
}

for _, direction in ipairs(DIRECTIONS) do
	bind(
		MOD .. " + " .. direction.key,
		"Enfocar la ventana: " .. direction.name,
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
	bind(MOD .. " + " .. key, first and "Ir al escritorio 1 (igual del 2 al 0)" or nil, hl.dsp.focus({ workspace = i }))
	bind(
		MOD .. " + SHIFT + " .. key,
		first and "Mover la ventana al escritorio 1 (igual del 2 al 0)" or nil,
		hl.dsp.window.move({ workspace = i })
	)
end
bind(MOD .. " + mouse_down", "Escritorio siguiente", hl.dsp.focus({ workspace = "e+1" }))
bind(MOD .. " + mouse_up", "Escritorio anterior", hl.dsp.focus({ workspace = "e-1" }))

---- SCREEN ----

bind("Print", "Captura: una zona", run(BIN .. "screenshot region"))
bind("SHIFT + Print", "Captura: toda la pantalla", run(BIN .. "screenshot screen"))
bind(MOD .. " + Print", "Captura: dibujar encima", run(BIN .. "screenshot edit"))
bind("CTRL + Print", "Copiar el texto de una zona", run(BIN .. "screen-text"))
bind(MOD .. " + SHIFT + Print", "Grabar una zona: empezar o parar", run(BIN .. "screen-record region"))
bind(MOD .. " + CTRL + Print", "Grabar toda la pantalla: empezar o parar", run(BIN .. "screen-record screen"))
bind(MOD .. " + SHIFT + C", "Copiar un color de la pantalla", run("hyprpicker --autocopy --notify"))

---- SESSION ----

bind(MOD .. " + Escape", "Bloquear", run("pidof hyprlock || hyprlock"))
bind(
	MOD .. " + M",
	"Cerrar sesión",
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
