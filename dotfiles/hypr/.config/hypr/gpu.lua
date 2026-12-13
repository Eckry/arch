-- Environment variables needed by the graphics card of this PC.
local NVIDIA = "0x10de"

local M = {}

local function read_line(path)
	local file = io.open(path)
	if not file then
		return nil
	end
	local line = file:read("l")
	file:close()
	return line
end

-- True when NVIDIA, with its own driver, is the only card. On hybrid laptops
-- the integrated card draws the desktop, so these variables would break it.
local function only_nvidia()
	if not read_line("/proc/driver/nvidia/version") then
		return false
	end
	for i = 0, 9 do
		local vendor = read_line("/sys/class/drm/card" .. i .. "/device/vendor")
		if vendor and vendor ~= NVIDIA then
			return false
		end
	end
	return true
end

function M.env()
	if not only_nvidia() then
		return {}
	end
	return {
		LIBVA_DRIVER_NAME = "nvidia",
		__GLX_VENDOR_LIBRARY_NAME = "nvidia",
	}
end

return M
