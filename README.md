# 🌐 Web-Rules-Engine (Yeer's Network Engine)

![Version](https://img.shields.io/badge/version-2.1-blue.svg)
![Manifest](https://img.shields.io/badge/Chrome-Manifest_V3-green.svg)
![License](https://img.shields.io/badge/license-MIT-orange.svg)

>这是一个基于 **Chrome Manifest V3** 开发的轻量级网络请求拦截工具。它可以让你像“瑞士军刀”一样灵活地操控浏览器的网络请求，支持动态注入请求头（Header）和网页重定向（Redirect）。

特别适用于自建服务（如 n8n, GCP 中枢, Cloudflare Workers）的无感鉴权和自动化访问。
>
---

## ✨ 核心特性

- **🚀 无感鉴权**：自动为指定域名注入 `Authorization` 或自定义 `X-Access-Pass` 等请求头，告别繁琐的登录弹窗。
- **🔄 灵活重定向**：支持将特定网址瞬间跳转至目标页面。
- **🛡️ 隐私保护**：所有规则存储在浏览器本地，敏感信息（Token/密码）在界面展示时自动打码，不经过任何第三方服务器。
- **⚡ 极速响应**：利用 Chrome 底层 `declarativeNetRequest` 引擎，拦截逻辑在浏览器网络层执行，不占内存，无感延迟。
- **🛠️ 可视化管理**：内置精美 UI，支持规则的 **添加、修改、删除** 及 **实时生效**。

---

## 🛠️ 安装指南

1. **下载代码**：将本项目文件夹下载到本地。
2. **打开扩展页面**：在 Chrome 浏览器地址栏输入 `chrome://extensions/`。
3. **启用开发者模式**：勾选页面右上角的“开发者模式”。
4. **加载插件**：点击“加载已解压的扩展程序”，选择本项目所在的文件夹。

---

## 💡 使用场景举例

### 1. 自动登录 Hugging Face Space (n8n)
- **拦截网址**: `your-space.hf.space`
- **Header 名称**: `Authorization`
- **Header 内容**: `Bearer hf_your_token_here`
- *效果：直接访问 n8n 链接，跳过登录框，解决 WebSocket 连接报错。*

### 2. GCP 中枢快捷访问
- **拦截网址**: `your-gcp-hub.com`
- **Header 名称**: `X-Access-Pass`
- **Header 内容**: `你的访问密码`
- *效果：配合 Cloudflare Worker 后端，实现“一键直达”管理面板。*

---

## 📂 文件结构

- `manifest.json`: 扩展核心配置文件 (MV3)。
- `popup.html`: 插件交互界面。
- `popup.js`: 核心逻辑：规则增删改查、动态注入。

---

## 📜 开源协议

本项目采用 [MIT License](LICENSE) 协议开源。

---
**Created with ❤️ by Yeer Lee**
