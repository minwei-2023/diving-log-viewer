# Diving Log Viewer

这是一个专为潜水员设计的纯前端 PWA（渐进式 Web 应用），用于将 Zepp / 华米 / Amazfit 智能手表（如 Amazfit Balance、T-Rex 等）导出的 `.fit` 运动文件，解析并转换为潜水界通用的 UDDF 格式，以便导入到专业的潜水日志软件（如 Diving Log、Subsurface）中。

## ✨ 核心特性

- **🚀 纯前端离线运行**：所有解析和转换工作全在本地浏览器完成，数据不上传服务器，保护隐私。支持安装为 PWA 离线使用。
- **📊 深度剖面图提取**：自动解析 FIT 文件中的深度（Depth）、时间（Timer）、温度（Temperature）等高密度连续数据。
- **📍 GPS 轨迹与潜点解析**：
  - 精确提取下水点的 GPS 坐标。
  - 内置 **OpenStreetMap** 逆向地理编码，自动将坐标翻译为国家和地名。
  - 支持调用 **Overpass API** 一键搜索坐标方圆 5 公里内的真实潜点名称。
- **📦 装备与气瓶管理**：支持自定义气瓶容量、起始气压、O₂ 比例，自动计算水面耗气率（SAC）。支持保存常用装备组为模板。
- **🔄 UDDF 导出**：一键导出为标准的 `.uddf` XML 格式，完美兼容全球主流潜水日志管理软件。

## 🛠️ 技术栈

- **HTML5 / CSS3 / JavaScript (Vanilla)**：无需构建工具，轻量级。
- **[fit-parser](https://github.com/jimmykane/fit-parser)**：用于解析 ANT+ FIT 文件的开源库（魔改版，增强了对 Zepp 手表动态多格式记录的支持）。
- **IndexedDB**：用于本地持久化存储潜水记录和装备模板。
- **Service Worker**：实现缓存与 PWA 安装功能。

## 🚀 如何使用

1. 打开网站（或在本地启动静态服务器：`python -m http.server 8888`）。
2. 从 Zepp App 中导出潜水运动的 `.fit` 文件。
3. 在页面中点击“导入 FIT 文件”并选择该文件。
4. 确认自动解析的 GPS 潜点、最大深度、时长等基础信息。
5. （可选）补全气瓶信息，点击**【🔍 查周边】**自动匹配潜点名称。
6. 点击**【保存并继续编辑】**。
7. 在列表页勾选记录，点击**【导出 UDDF】**，然后即可导入到 Diving Log 6.0 等软件中！

## 📄 协议

MIT License
