# DeepSeek Code TTS 文档导航

如果你只需要一个 WAV 文件，从[生成第一段语音](./01_start/01.md)开始。如果你的应用已经用 Rust 编写，可以[直接加载模型](./03_rust/01.md)，不必启动 `dc-server`。

## 选择接入方式

- **终端、脚本和非 Rust 应用**：[本地语音服务](./01_start/readme.md) → [HTTP 接口](./02_http/readme.md) → [Node.js 示例](./02_http/02.md)。多个客户端可以复用同一服务的模型。
- **Rust 应用**：[Rust 库](./03_rust/readme.md) → [在进程内合成](./03_rust/01.md)。由应用选择缓存路径，直接取得 WAV 字节，不涉及服务器访问密钥。
- **已经能生成语音**：[性能与排错](./04_operations/readme.md)。先测模型常驻时的耗时，再决定是否需要调整启动参数。

## 模型和推理库

首页的[中英混读样音](/serena.wav)由 `dc-server` 生成，使用 Serena 音色。播放的是静态文件，不会连接你的本地服务，也不会触发模型下载。

- [Qwen3-TTS-12Hz-0.6B-CustomVoice](https://modelscope.cn/models/Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice) 提供模型权重。
- [TaleChime](https://github.com/yexiyue/talechime) 的 `talechime-qwen3-tts` 0.4.1 基于 [Candle](https://github.com/huggingface/candle) 执行推理。
- [DeepSeek Code 的 TTS crate](https://github.com/deepseek-code-dev/deepseek-code/tree/2a1fa98575560472e8abe42206699d1785568401/crates/tts) 负责下载校验、模型复用、选择语言和封装 WAV。HTTP 接口由 `dc-server` 提供。

本文档以 DeepSeek Code 的 [TTS 接入提交](https://github.com/deepseek-code-dev/deepseek-code/commit/2a1fa98575560472e8abe42206699d1785568401) 为准。
