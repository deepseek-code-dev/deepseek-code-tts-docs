---
layout: home
title: 本地中英文语音合成
hero:
  name: DeepSeek Code TTS
  text: 本地中英文语音合成
  tagline: 用 HTTP 或 Rust 把文本转成 WAV。首次从 ModelScope 或 Hugging Face 下载模型，之后在本机合成，无需云端语音服务。
  actions:
    - theme: brand
      text: 生成第一段语音
      link: /zh/01_start/01
    - theme: alt
      text: 浏览文档
      link: /zh/
features:
  - title: HTTP API
    details: 调用 dc-server 的 GET /api/tts，处理鉴权、中文编码和错误响应。附 curl 与 Node.js 示例。
    link: /zh/02_http/01
    linkText: 查看接口
  - title: Rust 接入
    details: 直接调用 deepseek-code-tts，不启动 HTTP 服务。让多个任务复用同一个模型实例。
    link: /zh/03_rust/01
    linkText: 运行 Rust 示例
  - title: 性能与排错
    details: 区分首次下载、模型加载和实际合成时间。查看 Apple M2 和 Linux CPU 的实测与优化过程。
    link: /zh/04_operations/01
    linkText: 查看实测方法
---
