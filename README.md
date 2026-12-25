<div align="center">

# 🚀 bilibili-toy-starter

**哔哩哔哩 Toy 平台的 Vue 3 脚手架，附带登录、每日签到和排行榜示例。**

[![GitHub](https://img.shields.io/badge/GitHub-imba97%2Fbilibili--toy--starter-181717?logo=github&logoColor=white)](https://github.com/imba97/bilibili-toy-starter)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)
[![Vue 3](https://img.shields.io/badge/Vue-3.5-42b883?logo=vuedotjs&logoColor=white)](https://vuejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

</div>

## 特性

- 🔐 **登录与签到**。登录后展示昵称和 B 站等级，每日签到后把累计天数写入云存储并上报排行榜。
- 🏆 **排行榜**。展示参与人数和累计签到排名。可以只在自己的页面隐藏本人条目，服务端成绩保留。
- 📤 **分享成绩**。当天签到后可分享包含日期和累计天数的图片。B 站 App 内调用原生分享面板，网页和预览环境可保存图片。
- 🧪 **本地开发与预览**。开发服务器和 B 站 Toy 预览链接使用应用的 mock。正式 Toy 容器使用真实 SDK。
- 🛠️ **工具链**。Vite 开发和构建，Vue Router 文件路由，UnoCSS 样式，Vitest 测试。Antfu ESLint 和 vue-tsc 负责检查，simple-git-hooks 在提交前调用 nano-staged。
- 🚀 **发布**。支持本地预览后送审。已有 Toy 可在推送版本标签时由 GitHub Actions 自动提交更新。

## 仓库目录

```text
.
├── src/
│   ├── pages/                      # 签到、排行榜和关于
│   ├── components/                 # 登录入口和页面组件
│   ├── composables/                # 登录、签到和榜单逻辑
│   └── mock/                       # 应用数据与 SDK mock 处理器
├── public/                         # Vite 复制到构建产物的静态文件
├── scripts/                        # 打包、发布预览和钩子状态脚本
├── .github/workflows/release.yaml  # 版本标签触发 Toy 更新
├── vite.config.ts                  # Vite、Vue Router 和 UnoCSS 集成
├── vitest.config.ts                # 单测配置
├── eslint.config.ts                # ESLint 规则
└── tsconfig.json                   # TypeScript 和 ToySDK 环境类型
```

## 快速开始

使用 Node.js 22.13 及以上的 22.x、24.x，或 26 及以上。pnpm 版本由 `package.json` 中的 `packageManager` 指定。

```bash
pnpm install
pnpm dev
```

打开 `http://localhost:5173`，点击页面上的登录按钮即可用示例数据体验签到和排行榜。

## 开发与预览

`pnpm dev` 和 B 站 Toy 预览链接会启用 `src/mock/` 中的示例数据。开发环境里的签到数据和榜单隐藏偏好保存在浏览器中，刷新后可恢复。

签到和排行榜在正式 Toy 容器中连接真实平台数据，两个页面都会等用户登录后再读取。

## bilibili-toy SDK

starter 使用 `bilibili-toy@0.3.0` 调用哔哩哔哩 Toy SDK。下面的示例在已登录的正式 Toy 容器中读取本项目的累计签到天数。 [SDK 文档](https://github.com/imba97/bilibili-toy#readme)

```ts
import { cloud, toy } from 'bilibili-toy'

await toy.ready()
const saved = await cloud.get(['ci_total'])
const checkinDays = saved.ci_total ?? '0'
```

## Toy 发布

### 本地预览与提交

安装官方 Toy CLI 后，运行 `pnpm toy:login` 登录。已安装旧版的用户可用 `toy upgrade` 更新。首次创建可运行 `pnpm toy:publish` 构建并获取预览 URL。更新已有 Toy 时，先在当前终端设置 `TOY_ID` 为目标 ID，再运行以下命令。

```bash
pnpm toy:update "$TOY_ID"
```

打开返回的 `preview_url` 检查效果。确认后，对同一份 `dist` 再执行对应的 `toy create` 或 `toy update` 命令，并附加 `--yes` 提交审核。 [官方 Toy CLI 文档](https://www.bilibili.com/toy/publish/sdk/cli)

### 推送版本标签后自动送审

已有 Toy 可以配置 [发布 workflow](./.github/workflows/release.yaml)。在 GitHub 仓库的 **Settings → Secrets and variables → Actions → Secrets** 中添加以下配置。

| 名称 | 类型 | 值 |
| --- | --- | --- |
| `TOY_ID` | Repository secret | 已有 Toy 的 ID |
| `TOY_SESSION_TOKEN` | Repository secret | 为同一个 Toy 创建的 Deploy Token |

登录后用 `toy token create <toy-id>` 创建 Deploy Token，保存到上面的 `TOY_SESSION_TOKEN`。默认有效期为 30 天，到期前请更换。

配置好后运行 `pnpm release`，由 bumpp 提升版本、提交并推送版本标签。CI 只在推送匹配 `v*` 的标签时触发，按锁文件安装依赖、执行测试、构建 `dist`，然后用 Toy CLI v0.9.2 提交更新。作品上线时间取决于 B 站审核。

## 命令速查

| 命令 | 作用 |
| --- | --- |
| `pnpm dev` | 本地开发服务器，使用 mock 数据 |
| `pnpm build` | 构建到 `dist/` |
| `pnpm preview` | 本地预览生产构建 |
| `pnpm test` | 运行签到、登录和排行榜测试 |
| `pnpm test:watch` | 监听修改并运行测试 |
| `pnpm check` | 运行 ESLint 和 Vue 类型检查 |
| `pnpm lint --fix` | 应用 ESLint 的自动修复 |
| `pnpm staged` | 对暂存文件运行 ESLint |
| `pnpm hooks:install` / `pnpm hooks:status` | 安装或查看 pre-commit 钩子 |
| `pnpm pack:zip` | 构建并打包为 `.bundles/toy-<version>.zip` |
| `pnpm toy:publish` | 构建并生成首次创建预览 |
| `pnpm toy:update <id>` | 构建并生成已有 Toy 的更新预览 |
| `pnpm release` | 版本提交和打标签，推送匹配的标签时触发 CI |

## 编辑规范

| 改什么 | 编辑位置 |
| --- | --- |
| Toy 页面与导航 | `src/pages/`、`src/components/` 和 `src/App.vue` |
| 业务逻辑 | `src/composables/` |
| 应用专属 mock | `src/mock/` |
| SDK 封装与平台全局类型 | [bilibili-toy 仓库](https://github.com/imba97/bilibili-toy) |

Toy 页面部署在 `/toy/<slug>/`。Vite 的 `base: './'` 生成相对资源路径，Vue Router 使用 hash 路由以支持直接进入子页。

## 协议

[MIT](./LICENSE) © [imba97](https://github.com/imba97)
