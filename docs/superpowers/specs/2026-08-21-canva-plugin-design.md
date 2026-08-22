# Canva Codex Plugin Design

## Goal

为 Codex 增加一个名为 `canva` 的本地插件，让当前项目可以通过 Canva 官方远程 MCP 使用 Canva 相关能力。插件源码、配置和 marketplace 描述全部位于 `project001-爬山网站` 内。

## Scope

- 创建 `plugins/canva/.codex-plugin/plugin.json`，提供有效的插件元数据。
- 创建 `plugins/canva/.mcp.json`，声明 Canva 官方远程 MCP endpoint，并让认证在首次使用时触发。
- 创建 `.agents/plugins/marketplace.json`，以 repo-local marketplace 暴露插件。
- 不增加本地脚本、前端页面、数据库表或额外依赖。

## Data Flow

Codex 安装 `canva@project-local` 后读取 marketplace entry，加载插件 manifest，再读取 `.mcp.json`。调用 Canva 工具时由远程 MCP 服务处理 OAuth；项目不保存 Canva 密钥或账号信息。

## Error Handling

- manifest 缺失或字段不合法时由 `validate_plugin.py` 阻止交付。
- MCP 服务不可达或 OAuth 未完成时由 Codex 显示连接/授权错误，插件本身不吞掉错误。
- 配置只保存公开 endpoint，不写入 token、密码或 API key。

## Verification

- 运行 `python scripts/validate_plugin.py <plugin-path>`。
- 解析并检查 marketplace JSON，确认 source path、policy 和 category 完整。
- 检查工作区变更范围，确认没有写入项目目录之外的插件文件。
