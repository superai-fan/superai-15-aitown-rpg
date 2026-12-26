<div align="center">

# SuperAI AI-Town Sandbox

**SuperAI 幻境剧场**

[![License: MIT](https://img.shields.io/badge/License-MIT-black.svg?style=flat-square)](./LICENSE)
[![SuperAI Plugin](https://img.shields.io/badge/SuperAI-Plugin%20v1-111111.svg?style=flat-square)](./superai-plugin.json)
[![Website](https://img.shields.io/badge/Website-superai.fan-000000.svg?style=flat-square)](https://superai.fan)
[![Registry](https://img.shields.io/badge/Registry-superai--plugin--registry-222222.svg?style=flat-square)](https://github.com/superai-fan/superai-plugin-registry)

[SuperAI Official Website](https://superai.fan) · [Official Plugin Registry](https://github.com/superai-fan/superai-plugin-registry) · [Plugin Manifest](./superai-plugin.json)

</div>

---

## Overview / 项目简介

- **English**: Interactive multi-agent virtual world sandbox where autonomous characters converse, remember events, and evolve stories.
- **中文**: 多智能体自主交互虚拟沙盒剧场，角色拥有持久记忆与社交演化能力，支持剧本推演。

| Field / 字段 | Value / 说明 |
| :--- | :--- |
| **Plugin ID** | `superai-15` |
| **Slug** | `aitown-rpg` |
| **Category / 分类** | `developer-rpa` |
| **Execution Mode / 运行模式** | `hybrid` |
| **Ecosystem Compat / 兼容生态** | `superai, mcp, dsh` |
| **License / 开源协议** | `MIT` |

**Intent Tags / 意图标签**: `multi-agent` · `simulation` · `rpg` · `sandbox` · `storytelling` · `多智能体` · `沙盒推演` · `剧情剧场`

---

## Quick Start / 快速启动

```bash
git clone https://github.com/superai-fan/superai-15-aitown-rpg.git
cd superai-15-aitown-rpg
npm install
npm run dev
```

Build for production / 生产构建:

```bash
npm run build
```

### Local Bridge / 本地桥接服务 (`bridge/`)

This plugin includes an optional `bridge/` service for local tool orchestration and hybrid execution.

```bash
cd bridge
npm install
npm start
```

---

## SuperAI Ecosystem / SuperAI 开源生态

This repository is part of the **SuperAI Open-Source Community** and ships with a standard [`superai-plugin.json`](./superai-plugin.json) manifest registered in [`superai-fan/superai-plugin-registry`](https://github.com/superai-fan/superai-plugin-registry).

- Official Portal / 官网: [https://superai.fan](https://superai.fan)
- Plugin Registry / 插件注册中心: [https://github.com/superai-fan/superai-plugin-registry](https://github.com/superai-fan/superai-plugin-registry)

## License / 许可证

Released under the [MIT License](./LICENSE).
