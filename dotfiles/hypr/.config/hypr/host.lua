-- Settings of this PC: hosts/<hostname>.lua when it exists, defaults otherwise.
local defaults = {
	monitors = {
		{ output = "", mode = "preferred", position = "auto", scale = "auto" },
	},
}

local function read_hostname()
	local file = io.open("/etc/hostname")
	if not file then
		return nil
	end
	local name = file:read("l")
	file:close()
	return name
end

local function load_host(name)
	local module = "hosts." .. (name or "")
	local ok, result = pcall(require, module)
	if ok then
		return result
	end
	-- A missing file is fine, a broken one must be reported.
	if not tostring(result):find("module '" .. module .. "' not found", 1, true) then
		error(result)
	end
	return {}
end

return setmetatable(load_host(read_hostname()), { __index = defaults })
