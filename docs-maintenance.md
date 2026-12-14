# 文档维护记录

## 2026-12-14 · 创建独立中文文档站

参考 `tio-boot-docs` 的 VitePress 首页、中文分词搜索和本地检查流程。新增首页、文档导航、4 个章导读和 7 篇正文，按部、章、篇、节生成默认展开的侧边栏。内容对应 DeepSeek Code 提交 `2a1fa985` 和性能记录 `314680cc`。

- `pnpm install --prefer-offline`：安装 VitePress 1.6.4 与 Vue 3，生成 `pnpm-lock.yaml`。
- `pnpm docs:build && pnpm docs:check`：构建成功，`pages=13 sections=24 targets=66 problems=0`。检查范围是站内链接与静态 HTML，不包含外部网站。
- macOS 实例：从正文取出 curl 与 Node.js 示例，分别生成 5.28 秒和 2.88 秒的 WAV；空输入返回 HTTP 400，Node.js 未创建输出文件。Rust 示例使用 `rustc` 链接同一 Release profile 的本地依赖，生成 1.76 秒的单声道、24 kHz、16 位 WAV。没有从空目录重新构建独立 Cargo 项目。
- 使用 dsb 在构建产物上验证首页播放与暂停、快速开始、PowerShell 标签切换、中文搜索「模型下载」、`401：鉴权失败` 锚点、深浅色主题与返回首页。桌面侧栏有 3 部、4 章、7 篇、24 节，无折叠项。390 像素视口下从「打开目录」进入 Rust 正文，首页和正文无横向溢出。
- 未实测 Windows PowerShell、Linux 音频播放或线上部署。首页样音为 `docs/public/serena.wav`，播放不需要后台服务。
