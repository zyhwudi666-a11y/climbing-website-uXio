# Railway 部署

## 1. 创建服务

将项目推送到 GitHub，在 Railway 中选择 `Deploy from GitHub Repo`，选择本仓库。项目根目录就是包含 `package.json` 和 `railway.toml` 的目录。

Railway 会执行 `npm start`。该命令会先构建 Vite 前端，再启动 Express 服务。

## 2. 添加 MySQL

在同一个 Railway 项目中添加 MySQL 服务。将 `database/schema.sql` 和 `database/seed.sql` 导入 Railway MySQL 一次。

## 3. 环境变量

在 Node 服务中配置：

```env
OPENAI_API_KEY=...
OPENAI_BASE_URL=https://api.axionai.cc/v1
DB_HOST=${{MySQL.MYSQLHOST}}
DB_PORT=${{MySQL.MYSQLPORT}}
DB_USER=${{MySQL.MYSQLUSER}}
DB_PASSWORD=${{MySQL.MYSQLPASSWORD}}
DB_NAME=${{MySQL.MYSQLDATABASE}}
```

不要提交 `.env` 或把密钥写入仓库。

## 4. 验证

部署完成后打开 Railway 生成的域名，并检查：

```text
https://你的域名/health
```

应返回：

```json
{"ok":true}
```
