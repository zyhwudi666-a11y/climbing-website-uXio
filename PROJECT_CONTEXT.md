# 项目上下文

- 技术栈：Node.js、Express、OpenAI JavaScript SDK、dotenv。
- `POST /api/image` 接收 `prompt` 和可选的 `size`。
- API Key 使用环境变量 `OPENAI_API_KEY`，默认端口为 `3000`。
- OpenAI SDK 通过 `OPENAI_BASE_URL=https://api.axionai.cc/v1` 访问 Axion 中转站。
