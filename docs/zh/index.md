# DeepSeek Code TTS 文档导航

如果你只需要一个 WAV 文件，从[生成第一段语音](./01_start/01.md)开始。如果你的应用已经用 Rust 编写，可以[直接加载模型](./03_rust/01.md)，不必启动 `dc-server`。

## 选择接入方式

- **终端、脚本和非 Rust 应用**：[本地语音服务](./01_start/readme.md) → [HTTP 接口](./02_http/readme.md) → [Node.js 示例](./02_http/02.md)。多个客户端可以复用同一服务的模型。
- **Rust 应用**：[Rust 库](./03_rust/readme.md) → [在进程内合成](./03_rust/01.md)。由应用选择缓存路径，直接取得 WAV 字节，不涉及服务器访问密钥。
- **已经能生成语音**：[性能与排错](./04_operations/readme.md)。先测模型常驻时的耗时，再看 [Apple M2 实测](./04_operations/01.md)或 [Linux CPU 长文本优化](./04_operations/03.md)。

## 模型和推理库

首页的[中英混读样音](/serena.wav)由 `dc-server` 生成，使用 Serena 音色。播放的是静态文件，不会连接你的本地服务，也不会触发模型下载。

- `Qwen3-TTS-12Hz-0.6B-CustomVoice` 提供模型权重。服务按时区[选择下载源](./01_start/02.md#选择下载源)，也可以手动指定 ModelScope 或 Hugging Face。
- 已有本地缓存时，可以[直接读取 Qwen3-TTS 模型权重](./04_operations/04.md)，不必启动推理服务。
- [TaleChime](https://github.com/yexiyue/talechime) 的 `talechime-qwen3-tts` 0.4.1 基于 [Candle](https://github.com/huggingface/candle) 执行推理。
- [DeepSeek Code 的 TTS crate](https://github.com/deepseek-code-dev/deepseek-code/tree/e3415b96aa9321aff2f14ffb86bab4ce7ff0c83d/crates/tts) 负责下载校验、模型复用、选择语言和封装 WAV。HTTP 接口由 `dc-server` 提供。

本文档对应 DeepSeek Code 的 [TTS 多源下载和 Linux 优化提交](https://github.com/deepseek-code-dev/deepseek-code/commit/e3415b96aa9321aff2f14ffb86bab4ce7ff0c83d)。
