# 文档维护记录

## 2026-12-14 · 记录 Linux CPU 长文本优化和双源下载

对应 [DeepSeek Code `e3415b96`](https://github.com/deepseek-code-dev/deepseek-code/commit/e3415b96aa9321aff2f14ffb86bab4ce7ff0c83d)。新增[第 4 章第 3 篇](docs/zh/04_operations/03.md)，把未读完的样本、完整请求和固定帧实验分开记录。同步更新下载源、缓存复用、请求排队和同一请求内分段并行的说明。论文部分是待验证的实验建议。

- Linux Release 版预热后合成同一篇四段天气预报：345.03 秒降至 227.86 秒，音频时长 72.64 秒和 71.28 秒。输入按 UTF-8、LF 换行、末尾无换行计算，SHA-256 为 `d37f80eed0095b213b454a3132a8e7c37c93920731bb6f5a37efd6ff1b3679df`。未发布请求原文或生成音频。
- 主仓库合入远端锁文件更新后，15 项 Release TTS 测试（含真实权重逐采样对照）、7 项服务入口测试和 1 项路由测试通过。Apple 目标 Candle 特性树一致；未在 M2 或 Windows 上重新测速。
- `pnpm install --frozen-lockfile --prefer-offline`、`pnpm docs:build && pnpm docs:check` 通过，`pages=14 sections=31 targets=76 problems=0`。
- 使用 dsb 在本地预览中从首页进入实测方法，再进入 Linux 章节，核对两张表格和六个论文链接，返回 Apple M2 实测锚点；从文档导航进入下载源小节。390 像素宽度下 Linux 正文无整页横向溢出。未部署线上站点。

## 2026-12-14 · 创建独立中文文档站

参考 `tio-boot-docs` 的 VitePress 首页、中文分词搜索和本地检查流程。新增首页、文档导航、4 个章导读和 7 篇正文，按部、章、篇、节生成默认展开的侧边栏。内容对应 DeepSeek Code 提交 `2a1fa985` 和性能记录 `314680cc`。

- `pnpm install --prefer-offline`：安装 VitePress 1.6.4 与 Vue 3，生成 `pnpm-lock.yaml`。
- `pnpm docs:build && pnpm docs:check`：构建成功，`pages=13 sections=24 targets=66 problems=0`。检查范围是站内链接与静态 HTML，不包含外部网站。
- macOS 实例：从正文取出 curl 与 Node.js 示例，分别生成 5.28 秒和 2.88 秒的 WAV；空输入返回 HTTP 400，Node.js 未创建输出文件。Rust 示例使用 `rustc` 链接同一 Release profile 的本地依赖，生成 1.76 秒的单声道、24 kHz、16 位 WAV。没有从空目录重新构建独立 Cargo 项目。
- 使用 dsb 在构建产物上验证首页播放与暂停、快速开始、PowerShell 标签切换、中文搜索「模型下载」、`401：鉴权失败` 锚点、深浅色主题与返回首页。桌面侧栏有 3 部、4 章、7 篇、24 节，无折叠项。390 像素视口下从「打开目录」进入 Rust 正文，首页和正文无横向溢出。
- 未实测 Windows PowerShell、Linux 音频播放或线上部署。首页样音为 `docs/public/serena.wav`，播放不需要后台服务。
