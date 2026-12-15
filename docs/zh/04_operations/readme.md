# 性能与排错

先判断请求有没有成功返回音频。文件可播放但等待时间长，优先区分模型首次加载和常驻合成；没有音频，则根据 HTTP 状态定位失败阶段。

1. [测量合成速度](./01.md)：计算实时率，对比 Debug、Release 和 Apple Silicon 的 Metal 设置。
2. [按现象排错](./02.md)：从连接、鉴权和输入校验一路检查到缓存和推理。
3. [Linux CPU 长文本优化](./03.md)：从识别静音尾段、分段并行到合并多路计算、减少波形解码的数据搬运，比较完整音频、耗时和内存开销。
4. [直接读取 Qwen3-TTS 模型权重](./04.md)：从文件头定位张量，用 Python 还原 BF16 和 F32 数值，用 Node.js 分块检查全部权重。

macOS 的 Apple Silicon 构建启用 Metal，自动选择设备时若 Metal 不可用会回退到 CPU。当前 Windows 和 Linux 配置使用 CPU。Apple M2 和 Linux Ryzen 的测试文本、设备和运行环境不同，不宜横向比较。Windows 未实测合成速度。
