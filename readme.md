# DeepSeek Code TTS 文档站

[DeepSeek Code 本地 TTS](https://github.com/deepseek-code-dev/deepseek-code/tree/main/crates/tts) 的中文文档，使用 VitePress 1.6.4。站点本身不启动推理服务，不读取访问密钥。首页的 `docs/public/serena.wav` 是本机生成的静态样音。

## 本地运行

使用 Node.js 22.17+ 和 pnpm。进入本仓库根目录，执行：

```bash
pnpm install --frozen-lockfile
pnpm docs:dev
```

构建、检查和预览：

```bash
pnpm docs:build && pnpm docs:check
pnpm docs:preview
```

发布目录为 `docs/.vitepress/dist/`，按站点根路径提供静态文件即可。站点没有预设线上域名。

## 组织方式

入口是 [首页](docs/index.md) 和 [文档导航](docs/zh/index.md)。正文分为四章：

1. [本地语音服务](docs/zh/01_start/readme.md)：启动、试听、模型下载和缓存。
2. [HTTP 接口](docs/zh/02_http/readme.md)：请求约定和 Node.js 客户端。
3. [Rust 库](docs/zh/03_rust/readme.md)：通过路径依赖直接合成。
4. [性能与排错](docs/zh/04_operations/readme.md)：Apple M2 实测、[Linux CPU 长文本优化](docs/zh/04_operations/03.md)和请求诊断。

按 `docs/zh/NN_topic/readme.md` 写章导读，`NN.md` 写篇。一个文件一个 H1，篇内 H2 和 H3 使用不重复的标题。`docs/.vitepress/config.mts` 按目录排序，从标题生成四级侧边栏。新增章时确认 `guide()` 分组、首页入口和文档导航。修改目录或标题后重启开发服务。

`docs:check` 检查构建产物中的本地链接、锚点、目录层级与展开状态，不访问外部地址，不运行正文代码。更换样音时同步修改 `VoiceSample.vue` 的例句、时长和波形。结构变动记录在 [docs-maintenance.md](docs-maintenance.md)。
