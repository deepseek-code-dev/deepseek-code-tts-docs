# 文档维护记录

## 2026-12-14 · 验证 Linux x86-64 波形解码

[第 4 章第 3 篇](docs/zh/04_operations/03.md)补充生成与解码分段计时、并发方案对照、按时间排列的波形计算和完整请求的实测。仅为本地开发版结果。

- `TTS_TEST_MODEL=… RAYON_NUM_THREADS=16 cargo test --locked --release -j 3 -p deepseek-code-tts --lib -- --include-ignored --test-threads=1 --nocapture`：20 项通过，0 忽略。真实权重对照 1、8、100、150 帧，共 497,280 个 F32 采样点，与原解码器一致。测试包含语义码取模、非法输入、分块边界、取消和固定种子短句。`cargo test --locked -j 2 -p deepseek-code-server --bin dc-server --test tts`：7 项入口和 1 项路由测试通过。
- `cargo build --release --locked -j 3 -p deepseek-code-server --bin dc-server` 后测试同一篇四段预报。预热后 `/api/tts` 返回 HTTP 200，耗时 77.6285 秒，917 帧、73.36 秒，RTF 1.0582，进程峰值常驻内存 6.03 GiB。完整试听确认读到了最后一句，「出行」仍听起来像「出航」。唯一连续至少 1 秒且低于 −45 dBFS 的区间为 37.2–38.2 秒。另测断开长请求后立即发送短句，2.4872 秒收到 0.96 秒的 WAV。
- `cargo tree --locked --target aarch64-apple-darwin -p deepseek-code-tts -e features -i candle-core@0.11.0` 与优化前一致，未在 M2 实机上重新计时。

## 2026-12-14 · 验证 Linux x86-64 的 BF16 权重和多路合并计算

[第 4 章第 3 篇](docs/zh/04_operations/03.md)新增本地实验，与 `e3415b96` 的四路独立推理对比。复用同一份输入、已校验的权重和预热方法。这里记录的是开发版本，不表示已发布到服务端或文档站点。

- 使用 Ryzen 7 8745H、16 线程。矩阵、主干单步、固定帧 PCM 和完整请求分开记录。只合并预测器的中间版本生成 899 帧，耗时 143.03 秒，峰值常驻内存 6.57 GiB。
- 同时合并主干和预测器，预热后 `/api/tts` 返回 HTTP 200，用时 124.8146 秒，906 帧、72.48 秒，RTF 1.7221，峰值常驻内存 7.14 GiB。按 100 毫秒窗口检查，没有持续至少 1 秒且低于 −45 dBFS 的区间。试听读到末尾，「出行」仍有误读。单独测长请求 3 秒后断开，紧接着的短句用时 2.86 秒，返回 0.96 秒的 WAV。
- `TTS_TEST_MODEL=… RAYON_NUM_THREADS=16 cargo test --locked --release -p deepseek-code-tts --lib -- --include-ignored --test-threads=1 --nocapture`：17 项通过，包含真实模型的四路独立推理、1 到 4 路合并计算和第五句补位。固定种子 42 的短句逐采样一致。对照 `cargo tree --locked --target aarch64-apple-darwin -p deepseek-code-tts -e features -i candle-core@0.11.0` 输出无差异。未在 M2 实机上重新测速。
- 增加非法输入测试后，`cargo test --locked -p deepseek-code-tts --lib linux::projection::tests` 的 2 项 Debug 测试通过。`cargo test --locked -p deepseek-code-server --bin dc-server --test tts` 的 7 项入口测试和 1 项路由测试通过。
- `pnpm docs:build && pnpm docs:check` 通过，`pages=14 sections=33 targets=78 problems=0`。在本地预览中核对全文耗时、内存、读音说明及「把同一方法用于主干」锚点。390 像素视口下显示三张表格和六个论文链接，整页无横向溢出。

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
