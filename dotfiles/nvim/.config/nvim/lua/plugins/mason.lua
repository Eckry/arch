-- Formatters used by conform.lua. mason-lspconfig only installs LSP servers.
local formatters = { "clang-format", "prettierd", "ruff", "sql-formatter" }

local function install_missing(names)
  local registry = require("mason-registry")
  local missing = vim.tbl_filter(function(name)
    return not registry.is_installed(name)
  end, names)
  if #missing == 0 then
    return -- nothing to do: skip the registry refresh, it uses the network
  end
  registry.refresh(function()
    for _, name in ipairs(missing) do
      local package = registry.get_package(name)
      if not package:is_installing() then
        package:install()
      end
    end
  end)
end

return {
  {
    "williamboman/mason.nvim",
    cmd = { "Mason", "MasonInstall", "MasonUpdate", "MasonUninstall", "MasonLog" },
    config = true,
  },
  {
    "williamboman/mason-lspconfig.nvim",
    event = "VeryLazy",
    dependencies = { "williamboman/mason.nvim", "neovim/nvim-lspconfig" },
    config = function()
      require("mason-lspconfig").setup({
        ensure_installed = {
          "clangd", "pyright", "jsonls", "lemminx", "sqls", "vtsls", "eslint",
          "cssls", "html", "lua_ls",
        },
        automatic_enable = false, -- lsp.lua ya hace vim.lsp.enable()
      })
      install_missing(formatters)
    end,
  },
}
