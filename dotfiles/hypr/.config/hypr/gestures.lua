-- Touchpad gestures.
local scratchpads = require("scratchpads")

hl.gesture({ fingers = 3, direction = "horizontal", action = "workspace" })
hl.gesture({ fingers = 3, direction = "up", action = "fullscreen" })
hl.gesture({
	fingers = 3,
	direction = "down",
	action = function()
		scratchpads.toggle("terminal")
	end,
})
hl.gesture({ fingers = 4, direction = "down", action = "close" })
