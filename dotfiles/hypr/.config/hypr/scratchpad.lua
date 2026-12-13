-- The hidden workspace opened with SUPER + S. It starts a terminal when empty.
local NAME = "magic"
local WORKSPACE = "special:" .. NAME
local CLASS = "dropdown"

local M = { workspace = WORKSPACE, class = CLASS }

-- A visible but empty scratchpad is being closed, so it needs no terminal.
local function needs_terminal()
	local workspace = hl.get_workspace(WORKSPACE)
	return not workspace or (workspace.is_empty and not workspace.visible)
end

function M.toggle()
	if needs_terminal() then
		-- Its rule in rules.lua opens it here, which also shows the scratchpad.
		hl.exec_cmd("kitty --class " .. CLASS)
	else
		hl.dispatch(hl.dsp.workspace.toggle_special(NAME))
	end
end

return M
