# 目的地查询与缺失山峰登记设计

## 目标

在现有 `climbing_website` MySQL 数据库内建立两条职责独立的数据流：

1. 首页首图输入框查询已经收录的山峰、路线、GPS 轨迹和攻略，并在输入框下方直接返回结果。
2. 页面底部表单只登记数据库尚未收录的山峰，供运营人员在 DBeaver 中人工审核和补录。

正式数据与待处理请求分表保存。客户提交不会自动进入正式山峰库，也不会修改现有路线。

## 数据模型

### 正式数据

- `peaks`：山峰名称、别名、地区、海拔、简介、封面图和启用状态。
- `routes`：所属山峰、路线名称、难度、里程、爬升、预计用时、简介和审核状态。
- `route_tracks`：所属路线、轨迹格式、GPS 轨迹内容或文件地址。
- `guides`：所属山峰或路线、标题、摘要、正文和发布状态。
- `users`：用户基本信息和状态，为用户数量统计保留正式来源。

`routes.peak_id`、`route_tracks.route_id`、`guides.peak_id` 和 `guides.route_id` 使用外键维持关系。山峰和路线采用软状态字段，不因后台停用而破坏历史关联。

### 待补充数据

`route_requests` 调整为缺失山峰登记表：

- `mountain_name`：客户明确填写的山峰或目的地名称。
- `description`：客户补充的地区、景观、季节或路线需求。
- `contact`：可选联系方式。
- `status`：`pending`、`reviewed`、`added`、`rejected`。
- `created_at`、`updated_at`：提交与处理时间。

同一名称允许重复提交，避免误伤同名山峰；后台可以按名称聚合后人工判断。

## 数据概览

不创建容易过期的汇总表。DBeaver 或后续管理后台通过以下正式表实时统计：

- 山峰数量：启用的 `peaks` 数量。
- 路线数量：审核通过的 `routes` 数量。
- 用户数量：有效 `users` 数量。
- 攻略数量：已发布的 `guides` 数量。

待处理缺失山峰数量单独统计 `route_requests.status = 'pending'`。

## API

### 查询已有目的地

`GET /api/destinations/search?q=<keyword>`

- `q` 必填，去除首尾空格，最长 100 个字符。
- 按山峰名称、别名、地区和路线名称进行参数化模糊查询。
- 最多返回 10 个山峰，每个山峰附带已审核路线及已发布攻略摘要。
- GPS 返回轨迹标识与地址，不在搜索响应中展开大体积轨迹内容。

成功响应：

```json
{
  "results": [
    {
      "id": 1,
      "name": "四姑娘山",
      "region": "四川省阿坝州",
      "elevation": 6250,
      "summary": "……",
      "routes": [
        {
          "id": 8,
          "name": "大峰南坡路线",
          "difficulty": "intermediate",
          "distanceKm": 28.5,
          "durationHours": 16,
          "track": { "id": 3, "format": "gpx", "url": "/tracks/3" }
        }
      ],
      "guides": [{ "id": 5, "title": "大峰两日行程", "summary": "……" }]
    }
  ]
}
```

空关键词返回 HTTP 400。数据库不可用返回 HTTP 503。合法查询没有匹配时返回 HTTP 200 和空数组。

### 登记缺失山峰

`POST /api/route-requests`

请求字段：

```json
{
  "mountainName": "客户填写的山峰名称",
  "description": "可选补充说明",
  "contact": "可选联系方式"
}
```

`mountainName` 必填且最长 120 个字符，`description` 最长 2000 个字符，`contact` 最长 255 个字符。成功返回 HTTP 201：

```json
{ "id": 27, "status": "pending" }
```

## 前端交互

首图表单提交后进入加载状态并禁用重复提交。结果直接显示在输入框下方，包含山峰基本信息和路线摘要；无结果时明确提示客户可到页面底部登记。请求失败显示可重试提示，旧结果不会冒充本次查询结果。

底部表单拆分为山峰名称、补充描述和可选联系方式。提交成功后清空输入并显示登记编号；校验失败或数据库不可用时保留客户输入。

## DBeaver 执行

`database/schema.sql` 作为唯一结构来源，在 DBeaver 当前 MySQL 连接的 `climbing_website` 数据库中执行。脚本使用 `CREATE TABLE IF NOT EXISTS`，并以兼容迁移方式扩充已有 `route_requests`。执行后检查表、外键、索引，并用最少的示例山峰与路线验证查询；不向正式库批量填充虚构数据。

## 测试与验收

- API：空关键词、搜索命中、无结果、数据库异常、缺失山峰字段校验和成功登记。
- 数据访问：SQL 参数绑定、结果字段映射及一对多数据聚合。
- 前端：首图调用搜索接口并直接渲染结果；底部表单提交三个字段且具有加载、成功、空结果和错误反馈。
- 运行：`npm test`、`npm run build`，并在 DBeaver 执行 schema 后进行一次真实查询和一次真实缺失山峰登记。

## 范围限制

本阶段只建立数据结构、查询与登记链路，不建设完整后台管理页面、登录权限、地图轨迹渲染或自动把客户请求转为正式山峰。这些功能在真实运营流程明确后再增加。
