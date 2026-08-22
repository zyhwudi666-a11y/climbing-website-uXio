# 爬山网站图片接口

## 启动

```powershell
npm install
Copy-Item .env.example .env
```

编辑 `.env`，填入 `OPENAI_API_KEY`，然后运行：

```powershell
npm start
```

## API

健康检查：

```http
GET /health
```

生成图片：

```http
POST /api/image
Content-Type: application/json

{
  "prompt": "一座云雾中的山峰，日出，写实摄影风格",
  "size": "1024x1024"
}
```

返回：

```json
{
  "image": "data:image/png;base64,..."
}
```
