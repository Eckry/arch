-- Hyprland configuration. Docs: https://wiki.hypr.land
-- Keybinds, gestures and window rules live in their own modules (end of file).

local colors = require("colors")
local host = require("host")
local gpu = require("gpu")


------------------
---- MONITORS ----
------------------

-- Per-PC values live in hosts/<hostname>.lua
for _, monitor in ipairs(host.monitors) do
  hl.monitor(monitor)
end


-------------------
---- AUTOSTART ----
-------------------

-- The bar, idle lock and other daemons are systemd user services
-- (install/60-services.sh), not started here.
hl.on("hyprland.start", function()
  hl.exec_cmd("kitty")
  hl.exec_cmd("hyprpaper")
end)


-------------------------------
---- ENVIRONMENT VARIABLES ----
-------------------------------

hl.env("HYPRCURSOR_SIZE", "20")
hl.env("HYPRCURSOR_THEME", "BlackCrosshair-Hypr")

for name, value in pairs(gpu.env()) do
  hl.env(name, value)
end


-----------------------
---- LOOK AND FEEL ----
-----------------------

hl.config({
  cursor = {
    enable_hyprcursor = true,
  },
  general = {
    gaps_in          = 10,
    gaps_out         = 10,

    border_size      = 2,

    col              = {
      active_border   = colors.active_border,
      inactive_border = colors.inactive_border,
    },

    -- Resize windows by dragging their borders and gaps
    resize_on_border = true,

    allow_tearing    = false,

    layout           = "dwindle",

    snap             = {
      enabled = true,
      respect_gaps = true,
    },
  },

  decoration = {
    rounding         = 20,
    rounding_power   = 2,

    active_opacity   = 1.0,
    inactive_opacity = 1.0,

    shadow           = {
      enabled = false,
    },

    blur             = {
      enabled = true,
      variant = "kawase",
      size = 8,
      passes = 2,
      new_optimizations = true,
      xray = true,
      ignore_opacity = true,
      noise = 0.0117,
      contrast = 0.8916,
      brightness = 1.0,
      vibrancy = 0.1696,
      vibrancy_darkness = 0.0,
    },
  },

  animations = {
    enabled = true,
  },
})

-- Hyprland's default curves and animations
hl.curve("easeOutQuint", { type = "bezier", points = { { 0.23, 1 }, { 0.32, 1 } } })
hl.curve("easeInOutCubic", { type = "bezier", points = { { 0.65, 0.05 }, { 0.36, 1 } } })
hl.curve("linear", { type = "bezier", points = { { 0, 0 }, { 1, 1 } } })
hl.curve("almostLinear", { type = "bezier", points = { { 0.5, 0.5 }, { 0.75, 1 } } })
hl.curve("quick", { type = "bezier", points = { { 0.15, 0 }, { 0.1, 1 } } })
hl.curve("easy", { type = "spring", mass = 1, stiffness = 238.1191, dampening = 24.21279333 })

hl.animation({ leaf = "global", enabled = true, speed = 10, bezier = "default" })
hl.animation({ leaf = "border", enabled = true, speed = 5.39, bezier = "easeOutQuint" })
hl.animation({ leaf = "windows", enabled = true, speed = 4.79, spring = "easy" })
hl.animation({ leaf = "windowsIn", enabled = true, speed = 4.1, spring = "easy", style = "popin 87%" })
hl.animation({ leaf = "windowsOut", enabled = true, speed = 1.49, bezier = "linear", style = "popin 87%" })
hl.animation({ leaf = "fadeIn", enabled = true, speed = 1.73, bezier = "almostLinear" })
hl.animation({ leaf = "fadeOut", enabled = true, speed = 1.46, bezier = "almostLinear" })
hl.animation({ leaf = "fade", enabled = true, speed = 3.03, bezier = "quick" })
hl.animation({ leaf = "layers", enabled = true, speed = 3.81, bezier = "easeOutQuint" })
hl.animation({ leaf = "layersIn", enabled = true, speed = 4, bezier = "easeOutQuint", style = "fade" })
hl.animation({ leaf = "layersOut", enabled = true, speed = 1.5, bezier = "linear", style = "fade" })
hl.animation({ leaf = "fadeLayersIn", enabled = true, speed = 1.79, bezier = "almostLinear" })
hl.animation({ leaf = "fadeLayersOut", enabled = true, speed = 1.39, bezier = "almostLinear" })
hl.animation({ leaf = "workspaces", enabled = true, speed = 1.94, bezier = "almostLinear", style = "fade" })
hl.animation({ leaf = "workspacesIn", enabled = true, speed = 1.21, bezier = "almostLinear", style = "fade" })
hl.animation({ leaf = "workspacesOut", enabled = true, speed = 1.94, bezier = "almostLinear", style = "fade" })
hl.animation({ leaf = "zoomFactor", enabled = true, speed = 7, bezier = "quick" })

hl.config({
  dwindle = {
    -- A window keeps its split direction when the layout changes
    preserve_split = true,
  },
})


----------------
----  MISC  ----
----------------

hl.config({
  misc = {
    -- A plain color until the wallpaper loads, instead of the Hyprland logo
    disable_hyprland_logo    = true,
    disable_splash_rendering = true,
    background_color         = colors.background,
  },
})


---------------
---- INPUT ----
---------------

hl.config({
  input = {
    kb_layout = "latam",

    follow_mouse = 1,
    sensitivity = 0, -- -1.0 to 1.0, 0 means no change

    touchpad = {
      natural_scroll = true,
    },

    numlock_by_default = true,
    repeat_rate = 50,
    repeat_delay = 200,
    natural_scroll = false,
  },
})


-----------------
---- MODULES ----
-----------------

require("binds")
require("gestures")
require("rules")
