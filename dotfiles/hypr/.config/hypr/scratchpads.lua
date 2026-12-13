-- Hidden workspaces that open over your work with one key. Opening an empty
-- one starts its app. To add one: an entry here and a shortcut in binds.lua.
local BIN = "~/.local/bin/"

local function in_terminal(class, command)
	return "kitty --class " .. class .. (command and " -e " .. command or "")
end

-- width and height are fractions of the screen. Without "top" it is centered.
local M = {
	list = {
		terminal = {
			class = "dropdown",
			command = in_terminal("dropdown"),
			width = 0.8,
			height = 0.5,
			top = 60,
		},
		music = {
			class = "brave-music.youtube.com__-.*",
			command = "brave --app=https://music.youtube.com",
			width = 0.8,
			height = 0.8,
		},
		note = {
			class = "quick-note",
			command = in_terminal("quick-note", BIN .. "quick-note"),
			width = 0.5,
			height = 0.6,
		},
		calculator = {
			class = "calculator",
			command = in_terminal("calculator", "qalc"),
			width = 0.35,
			height = 0.45,
		},
	},
}

function M.workspace(name)
	return "special:" .. name
end

-- A visible but empty scratchpad is being closed, so it needs no app.
local function needs_app(name)
	local workspace = hl.get_workspace(M.workspace(name))
	return not workspace or (workspace.is_empty and not workspace.visible)
end

function M.toggle(name)
	if needs_app(name) then
		-- Its rule in rules.lua opens it here, which also shows the scratchpad.
		hl.exec_cmd(M.list[name].command)
	else
		hl.dispatch(hl.dsp.workspace.toggle_special(name))
	end
end

return M
