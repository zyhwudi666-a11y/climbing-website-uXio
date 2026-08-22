USE climbing_website;

START TRANSACTION;

INSERT INTO peaks (name) VALUES ('江西武功山') ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id);
SET @peak_id = LAST_INSERT_ID();
INSERT INTO routes (peak_id, name, difficulty_level, distance_label, elevation_gain_label, duration_label) VALUES
(@peak_id, '龙山村 → 发云界 → 绝望坡 → 观音宕 → 金顶', 4, '约22km', '约1900–2250m', '8–10h+ / 2天')
ON DUPLICATE KEY UPDATE difficulty_level = 4, distance_label = '约22km', elevation_gain_label = '约1900–2250m', duration_label = '8–10h+ / 2天';

INSERT INTO peaks (name) VALUES ('云南虎跳峡') ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id);
SET @peak_id = LAST_INSERT_ID();
INSERT INTO routes (peak_id, name, difficulty_level, distance_label, elevation_gain_label, duration_label) VALUES
(@peak_id, '桥头 → 纳西雅阁 → 28道拐 → Halfway → 中虎跳', 3, '约22–26km', '约1200m', '8–10h / 2天')
ON DUPLICATE KEY UPDATE difficulty_level = 3, distance_label = '约22–26km', elevation_gain_label = '约1200m', duration_label = '8–10h / 2天';

INSERT INTO peaks (name) VALUES ('云南雨崩') ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id);
SET @peak_id = LAST_INSERT_ID();
INSERT INTO routes (peak_id, name, difficulty_level, distance_label, elevation_gain_label, duration_label) VALUES
(@peak_id, '尼农 → 雨崩村 / 冰湖线', 4, '进村约14km；冰湖约18km', '约900m/段', '5–12h/段')
ON DUPLICATE KEY UPDATE difficulty_level = 4, distance_label = '进村约14km；冰湖约18km', elevation_gain_label = '约900m/段', duration_label = '5–12h/段';

INSERT INTO peaks (name) VALUES ('惠州罗浮山') ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id);
SET @peak_id = LAST_INSERT_ID();
INSERT INTO routes (peak_id, name, difficulty_level, distance_label, elevation_gain_label, duration_label) VALUES
(@peak_id, '景区大门 → 白莲湖 → 狮子峰 → 好汉坡 → 飞云顶', 3, NULL, NULL, '4–6h')
ON DUPLICATE KEY UPDATE difficulty_level = 3, distance_label = NULL, elevation_gain_label = NULL, duration_label = '4–6h';

INSERT INTO peaks (name) VALUES ('惠州四方山') ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id);
SET @peak_id = LAST_INSERT_ID();
INSERT INTO routes (peak_id, name, difficulty_level, distance_label, elevation_gain_label, duration_label) VALUES
(@peak_id, '四方山 → 32山头 → 飞云顶 → 酥醪村', 4, '约16km', '约1100m', '7–8h')
ON DUPLICATE KEY UPDATE difficulty_level = 4, distance_label = '约16km', elevation_gain_label = '约1100m', duration_label = '7–8h';

INSERT INTO peaks (name) VALUES ('泰山') ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id);
SET @peak_id = LAST_INSERT_ID();
INSERT INTO routes (peak_id, name, difficulty_level, distance_label, elevation_gain_label, duration_label) VALUES
(@peak_id, '红门 → 中天门 → 十八盘 → 南天门 → 玉皇顶', 3, '约9.5km', NULL, '4–6h')
ON DUPLICATE KEY UPDATE difficulty_level = 3, distance_label = '约9.5km', elevation_gain_label = NULL, duration_label = '4–6h';

INSERT INTO peaks (name) VALUES ('华山') ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id);
SET @peak_id = LAST_INSERT_ID();
INSERT INTO routes (peak_id, name, difficulty_level, distance_label, elevation_gain_label, duration_label) VALUES
(@peak_id, '北峰 → 西峰 → 南峰 → 东峰 → 中峰', 5, '约20km', '约1700m', '10–12h')
ON DUPLICATE KEY UPDATE difficulty_level = 5, distance_label = '约20km', elevation_gain_label = '约1700m', duration_label = '10–12h';

INSERT INTO peaks (name) VALUES ('五台山') ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id);
SET @peak_id = LAST_INSERT_ID();
INSERT INTO routes (peak_id, name, difficulty_level, distance_label, elevation_gain_label, duration_label) VALUES
(@peak_id, '大顺朝台', 5, '约70–74km', '约3500m', '2–3天')
ON DUPLICATE KEY UPDATE difficulty_level = 5, distance_label = '约70–74km', elevation_gain_label = '约3500m', duration_label = '2–3天';

INSERT INTO peaks (name) VALUES ('苏州穹窿山') ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id);
SET @peak_id = LAST_INSERT_ID();
INSERT INTO routes (peak_id, name, difficulty_level, distance_label, elevation_gain_label, duration_label) VALUES
(@peak_id, '爱心线', 2, '约9–10.5km', '约280–440m', '3–5h')
ON DUPLICATE KEY UPDATE difficulty_level = 2, distance_label = '约9–10.5km', elevation_gain_label = '约280–440m', duration_label = '3–5h';

INSERT INTO peaks (name) VALUES ('长沙岳麓山') ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id);
SET @peak_id = LAST_INSERT_ID();
INSERT INTO routes (peak_id, name, difficulty_level, distance_label, elevation_gain_label, duration_label) VALUES
(@peak_id, '心越线', 2, '约8.26km', '约513m', '2–4h')
ON DUPLICATE KEY UPDATE difficulty_level = 2, distance_label = '约8.26km', elevation_gain_label = '约513m', duration_label = '2–4h';

INSERT INTO peaks (name) VALUES ('苏州虞山') ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id);
SET @peak_id = LAST_INSERT_ID();
INSERT INTO routes (peak_id, name, difficulty_level, distance_label, elevation_gain_label, duration_label) VALUES
(@peak_id, '兔子线', 1, '约6km', '约242m', '2–3h')
ON DUPLICATE KEY UPDATE difficulty_level = 1, distance_label = '约6km', elevation_gain_label = '约242m', duration_label = '2–3h';

INSERT INTO peaks (name) VALUES ('浙江杏梅尖') ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id);
SET @peak_id = LAST_INSERT_ID();
INSERT INTO routes (peak_id, name, difficulty_level, distance_label, elevation_gain_label, duration_label) VALUES
(@peak_id, '瑶坞村 → 杏梅尖 → 环线', 4, '约13.5km', '约1430m', '约5–7h*')
ON DUPLICATE KEY UPDATE difficulty_level = 4, distance_label = '约13.5km', elevation_gain_label = '约1430m', duration_label = '约5–7h*';

INSERT INTO peaks (name) VALUES ('南太行') ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id);
SET @peak_id = LAST_INSERT_ID();
INSERT INTO routes (peak_id, name, difficulty_level, distance_label, elevation_gain_label, duration_label) VALUES
(@peak_id, '南太行经典穿越线', 5, '约50km', '视具体轨迹', '2–3天')
ON DUPLICATE KEY UPDATE difficulty_level = 5, distance_label = '约50km', elevation_gain_label = '视具体轨迹', duration_label = '2–3天';

INSERT INTO peaks (name) VALUES ('黄山') ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id);
SET @peak_id = LAST_INSERT_ID();
INSERT INTO routes (peak_id, name, difficulty_level, distance_label, elevation_gain_label, duration_label) VALUES
(@peak_id, '前山/后山经典环线', 4, '约10–15km*', '视路线', '6–9h*')
ON DUPLICATE KEY UPDATE difficulty_level = 4, distance_label = '约10–15km*', elevation_gain_label = '视路线', duration_label = '6–9h*';

INSERT INTO peaks (name) VALUES ('北京香山') ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id);
SET @peak_id = LAST_INSERT_ID();
INSERT INTO routes (peak_id, name, difficulty_level, distance_label, elevation_gain_label, duration_label) VALUES
(@peak_id, '香山 → 香炉峰经典线', 2, '约5–8km*', '视路线', '2–4h*')
ON DUPLICATE KEY UPDATE difficulty_level = 2, distance_label = '约5–8km*', elevation_gain_label = '视路线', duration_label = '2–4h*';

COMMIT;
