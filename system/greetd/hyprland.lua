-- The Hyprland that shows the login screen, with nothing else in it.

-- Keep this first. When a config fails before any shortcut exists, Hyprland
-- adds emergency ones that open a terminal, which must not happen here.
hl.bind("SUPER + F24", hl.dsp.no_op())

hl.env("HYPRCURSOR_THEME", "BlackCrosshair-Hypr")
hl.env("HYPRCURSOR_SIZE", "20")

hl.monitor({ output = "", mode = "preferred", position = "auto", scale = "auto" })

hl.config({
	general = { gaps_in = 0, gaps_out = 0, border_size = 0 },
	decoration = { rounding = 0, blur = { enabled = false }, shadow = { enabled = false } },
	animations = { enabled = false },
	input = { kb_layout = "latam", numlock_by_default = true, touchpad = { natural_scroll = true } },
	xwayland = { enabled = false },
	ecosystem = { no_update_news = true, no_donation_nag = true },
	misc = {
		disable_hyprland_logo = true,
		disable_splash_rendering = true,
		disable_hyprland_guiutils_check = true,
		-- start-hyprland is not used on purpose: after a crash it offers a
		-- session with the default shortcuts. greetd already restarts this.
		disable_watchdog_warning = true,
		background_color = "@BACKGROUND@",
	},
})

hl.on("hyprland.start", function()
	hl.exec_cmd("gjs -m /etc/greetd/greeter/main.js @USER@; hyprctl dispatch 'hl.dsp.exit()'")
end)
