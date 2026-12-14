# 性能与排错

先判断请求有没有成功返回音频。文件可播放但等待时间长，优先区分模型首次加载和常驻合成；没有音频，则根据 HTTP 状态定位失败阶段。

1. [测量合成速度](./01.md)：计算实时率，对比 Debug、Release 和 Apple Silicon 的 Metal 设置。
2. [按现象排错](./02.md)：从连接、鉴权和输入校验一路检查到缓存和推理。

macOS 的 Apple Silicon 构建启用 Metal，自动选择设备时若 Metal 不可用会回退到 CPU。当前 Windows 和 Linux 配置使用 CPU。下文的速度仅来自 Apple M2；Windows GNU 和 Linux GNU x64 做过 TTS crate 的交叉编译检查，没有在两套系统上实测合成速度。
