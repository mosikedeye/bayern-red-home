# 红色主场 · Bayern Fan Hub

独立开发的中文拜仁慕尼黑球迷网站（非俱乐部官方产品）。本仓库保存 2026-12-26 数据快照下的 V14 网站完整源文件，并保留经典居中拼贴首页。

## 功能

- 赛程、赛果、积分榜与观赛倒计时；通过 OpenLigaDB 在页面开启期间自动同步。
- 2023/24–2026/27 四赛季比较、比赛详情、进球与球员历史档案。
- 球员数据中心、战术阵型、荣誉殿堂；中文与移动端适配。

## 本地运行

无需安装前端依赖。Python 3：

```bash
python -m http.server 8080 --directory dist
```

访问 `http://localhost:8080`。网络不可达时使用本地已核对数据。数据更新和验证详见 [DATA-UPDATES.md](DATA-UPDATES.md)。

```bash
node scripts/verify-data.mjs
node scripts/verify-analytics.mjs
```

## 目录

- `dist/`：完整静态页面、脚本、样式、数据及素材。
- `scripts/`：数据生成和验证脚本。

原始数据源包括 FC Bayern 官网、德国足协及 OpenLigaDB（ODbL）；页面的“数据来源”保留具体来源和素材署名。队徽、俱乐部肖像、照片各有原权利人和使用条件。私人备份，不代表已取得全部素材公开发行授权；公开前需逐一核查。原站发布配置与凭证不包含在此仓库。
