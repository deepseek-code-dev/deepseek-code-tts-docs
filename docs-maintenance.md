# 文档维护记录

## 2026-12-14 · 直接读取 Qwen3-TTS 模型权重

新增[第 4 章第 4 篇](docs/zh/04_operations/04.md)，从文档导航、章导读和 Linux 权重统计小节进入。以[固定版本的两份权重](https://github.com/deepseek-code-dev/deepseek-code/blob/4013131f39c94bb3bde50bc6f923814b33d80e79/crates/tts/src/model.rs#L77-L86)解释相对偏移、小端字节序与 BF16 展开。模型文件不随文档分发。

- 直接从 Markdown 提取脚本，在 Linux 运行正文的四组 Bash 命令。`sha256sum` 与清单相同；`python3 -I read_weights.py` 在文件偏移 49,232 读出的 8 个 BF16 值与正文逐字一致，偏移 69,472 的 F32 卷积首值为 `-0.00015919396537356079`。缺失张量、文件截断、超长头、越界和形状不符均拒绝读取。
- `node scan_weights.mjs` 扫描 402 + 496 个张量，数值、零值、全零块和非有限值四组计数与正文表格一致。另用构造输入验证 64 个负零、正负无穷大和 NaN。未执行 macOS 的 `shasum` 命令。
- `pnpm docs:build && pnpm docs:check` 通过，`pages=15 sections=71 targets=119 problems=0`。本地预览在 1300 和 390 像素宽度下检查入口、脚本展开、示例数值和表格，能往返 Linux 权重统计小节，无整页横向溢出。

## 2026-12-14 · 验证 Linux x86-64 前馈分块与猜码原型

对应 [DeepSeek Code `4013131f`](https://github.com/deepseek-code-dev/deepseek-code/commit/4013131f39c94bb3bde50bc6f923814b33d80e79)。[第 4 章第 3 篇](docs/zh/04_operations/03.md#减少前馈网络的中间读写)区分固定输出、随机 HTTP 请求和未合入的原型。未发布天气预报原文或录音。

- 16 个 Rayon 线程，独立进程预热，种子 42 先旧后新，28.3044 → 27.5880 秒；种子 17 先新后旧，28.4266 → 27.6024 秒。3,168,000 个 F32 采样点逐位相同。另在同一进程按段派生不同种子，四组开关对照累计 129.0461 → 127.1239 秒，6,395,520 个采样点逐位相同。
- `cargo test --release --locked -j3 -p deepseek-code-tts --lib linux::projection::tests` 5 项通过；另用 `TTS_TEST_MODEL=… RAYON_NUM_THREADS=16 cargo test --locked --release -j 3 -p deepseek-code-tts --lib -- --include-ignored --test-threads=1 --nocapture --skip linux::projection::tests` 27 项通过、0 忽略。Apple 目标 Candle 特性树不变，未在 M2 上计时。
- Release `dc-server` 构建成功，`cargo test --locked --release -j 2 -p deepseek-code-server --bin dc-server --test tts`：7 项入口、1 项路由通过。九路、十路 BF16 投影实例的 ZMM 乘加均未使用栈地址。
- 已有缓存，短句预热 6.9816 秒。随后三次全文 `/api/tts` 请求均为 HTTP 200，耗时 29.3771、28.1262、30.7132 秒，音频长 64.08、65.12、66.80 秒。中位数比共享前缀版高 4.34%。峰值常驻内存 5.98 GiB。三份均读到结尾，有「出行」误读；第一份在「最低」之后停顿约 1.2 秒。另起服务，3.002 秒断开长请求，随后的短句 2.2245 秒返回 0.96 秒 WAV。
- [猜码实验](docs/zh/04_operations/03.md#加上猜错回退的实际合成时间)：先在全文统计 23,100 次猜测，再对照两个位置的计算成本、真实短句含回退的合成耗时和 1–4 个候选。没有训练、修改权重或使用外部 GPU。
- [尾段猜码](docs/zh/04_operations/03.md#只在最后一两段猜码)：只剩一两段时猜一个候选，基础种子 101 和 133 的全文耗时分别为 28.9129 → 28.8621 秒、42.1338 → 40.4637 秒。两次共 3,331,200 个 F32 采样点逐位相同。
- [权重检查与波形原型](docs/zh/04_operations/03.md#从权重文件看还有哪些计算可以省)：本地只读扫描 898 个张量，共 1,076,346,113 个数值，均有限。32 列预排和分块上采样组合在种子 42、17 下分别为 27.6613 → 25.8244 秒、27.5685 → 25.9794 秒，3,168,000 个 F32 采样点逐位相同。两个原型分开测试，均未接入服务。
- 两轮记录一起执行 `pnpm docs:build && pnpm docs:check`，`pages=14 sections=65 targets=110 problems=0`。本地预览以 1300 和 390 像素宽分别点击共享前缀、前馈分块、卷积重排和尾段猜码链接，核对权重数值、23 张表及 28 行请求结果，均无失效页内锚点或整页横向溢出。未部署线上站点。

## 2026-12-14 · 验证 Linux x86-64 同批片段共享语音前缀

对应 [DeepSeek Code `5bb967e2`](https://github.com/deepseek-code-dev/deepseek-code/commit/5bb967e25aa1e73fb2fe4799a65ab41355afb35a)。[第 4 章第 3 篇](docs/zh/04_operations/03.md#同批片段只算一次语音前缀)记录主干初始化、缓存隔离、求和顺序和未采用的波形重排。未发布天气预报原文或录音。

- 同机 16 个 Rayon 线程，种子 42 先旧后新，`Model::synthesize` 29.4396 → 28.0033 秒；种子 17 先新后旧，29.8639 → 28.1325 秒。3,168,000 个 F32 采样点逐位一致。实验程序改成 1,024 项求和，自检回退后种子 42 的 1,574,400 个采样点也逐位一致。
- `TTS_TEST_MODEL=… RAYON_NUM_THREADS=16 cargo test --locked --release -j 3 -p deepseek-code-tts --lib -- --include-ignored --test-threads=1 --nocapture`：31 项通过，0 忽略，含中英文逐层缓存、首词元相同与不同的输入、1–11 句、补位、取消及帧上限。Apple 目标的 Candle 特性树对比无差异，未在 M2 计时。
- Release `dc-server` 构建成功，`cargo test --locked --release -j 2 -p deepseek-code-server --bin dc-server --test tts`：7 项入口、1 项路由通过。实际二进制的九路、十路 ZMM 融合乘加均未使用栈地址。
- 本机缓存，首次短句预热 7.7882 秒，随后三次 `/api/tts` 均为 HTTP 200，耗时 25.3993、28.5257、28.1553 秒，音频长 60.80、67.44、64.16 秒，RTF 0.4178、0.4230、0.4388。峰值常驻内存 5.92 GiB。三次都读到最后一句，未检出连续一秒低于 −45 dBFS 的区间，仍有「出行」误读。独立启动服务，在 3.001 秒断开长请求，接着的短句用时 2.2223 秒，返回 0.96 秒 WAV。

## 2026-12-14 · 验证 Linux x86-64 声学码预测器两位置预填充

对应 [DeepSeek Code `60dc39e3`](https://github.com/deepseek-code-dev/deepseek-code/commit/60dc39e3be8682b2a101026880b0dc73a8a7cadb)。[第 4 章第 3 篇](docs/zh/04_operations/03.md#加速每帧开始的两个位置)记录两位置预填充、按 CPU 检查求和次序、内存取舍和未采用的并行解码。

- 种子 42 先新后旧，`Model::synthesize` 从 31.8166 降到 29.5579 秒，种子 17 先旧后新从 32.4425 降到 30.7410 秒。两对输出共 3,168,000 个 F32 采样点逐位相同。另比较 1–10 路最终隐藏状态和五层缓存，1,239,040 个 F32 值一致。强制改为 1,024 项求和，加载时自检回退，种子 42 全文与基线一致。
- `TTS_TEST_MODEL=… RAYON_NUM_THREADS=16 cargo test --locked --release -j 3 -p deepseek-code-tts --lib -- --include-ignored --test-threads=1 --nocapture`：31 项通过、0 忽略，含两位置遮罩、分组、舍入、1–11 句、取消和帧上限。Apple 目标的 Candle 特性树无差异，未在 M2 实机计时。
- Release `dc-server` 构建成功，`cargo test --locked --release -j 2 -p deepseek-code-server --bin dc-server --test tts`：7 项入口、1 项路由通过。实际二进制九路、十路 ZMM 融合乘加均未使用栈地址。
- 使用本地缓存，预热 6.5329 秒。三次 `/api/tts` 请求均为 HTTP 200，耗时 29.8107、29.2023、31.4578 秒，音频 64.72、63.12、66.56 秒，RTF 0.4606、0.4626、0.4726。峰值常驻内存 5.87 GiB。三次都读到最后一句，未检出连续一秒低于 −45 dBFS 的区间，仍有「出行」误读。另起服务在 3.002 秒断开长请求，短句 2.107 秒收到 0.96 秒的 WAV。
- 两轮记录一起执行 `pnpm docs:build && pnpm docs:check`，14 页、53 节、98 个目标、0 问题。浏览器以 1300 和 390 像素宽分别点击两节的正文链接，核对 14 张表、22 次请求、1–11 句计时、峰值内存和全文对照，页面无横向溢出。仅本地预览。

## 2026-12-14 · 验证 Linux x86-64 并行投影与注意力缓存读取

对应 [DeepSeek Code `2258c1aa`](https://github.com/deepseek-code-dev/deepseek-code/commit/2258c1aac804802650c7122decd5aae39796064d)。[第 4 章第 3 篇](docs/zh/04_operations/03.md#并行投影和直接读取注意力缓存)记录预测器耗时、寄存器溢出导致的性能回退、按步长读取历史、两组固定输出和服务调用。未发布预报原文或音频。

- 相对 `2f7d76ac`，同机 16 个 Rayon 线程，每个进程加载权重后分别预热，只计 `Model::synthesize`。种子 42 先旧后新 36.2985 → 31.7504 秒；种子 17 先新后旧 36.6681 → 31.8684 秒。两对输出分别为 65.60 和 66.40 秒，3,168,000 个 F32 采样点逐位相同。中间一版两次都要约 47 秒，改用有界半块索引后恢复。
- `TTS_TEST_MODEL=… RAYON_NUM_THREADS=16 cargo test --locked --release -j 3 -p deepseek-code-tts --lib -- --include-ignored --test-threads=1 --nocapture`：29 项通过，0 忽略，包含两种投影内核对照、带偏移的非连续张量、1–11 句真实权重对照、取消和帧上限。Apple 目标的 Candle 特性树没有变化，未在 M2 实机计时。
- `cargo build --release --locked -j 3 -p deepseek-code-server --bin dc-server` 成功，`cargo test --locked --release -j 2 -p deepseek-code-server --bin dc-server --test tts`：7 项入口、1 项路由通过。核对 Release 服务的 BF16 投影机器码，九路、十路分别有 36、40 条 ZMM 融合乘加指令，均不读写栈上累加器。
- 已缓存模型，预热 6.6857 秒。三次 `/api/tts` 请求均为 HTTP 200，耗时 32.3466、32.3957、31.9333 秒，音频 64.80、64.32、64.48 秒，RTF 0.4992、0.5037、0.4952。峰值常驻内存 5.97 GiB。三次都读到最后一句，未检出连续一秒低于 −45 dBFS 的区间，仍有「出行」误读。另起服务在 3.003 秒断开长请求，短句 2.419 秒收到 0.96 秒的 WAV。

## 2026-12-14 · 验证 Linux x86-64 波形解码分块与残差计算

对应 [DeepSeek Code `2f7d76ac`](https://github.com/deepseek-code-dev/deepseek-code/commit/2f7d76acbeec4b48552331da5cd423f5a581dc9e)。[第 4 章第 3 篇](docs/zh/04_operations/03.md#在同一小块内完成波形计算)分别记录波形解码、固定输出的全文合成与服务请求。未发布预报原文或音频。

- 与 `bd86f0fc` 对照，16 线程，80、100、150 帧各测三轮，解码耗时中位数降低 42.4%–43.9%。固定种子 42，两版各预热后合成同一篇预报一次，`Model::synthesize` 从 48.3101 秒降至 35.9457 秒，1,574,400 个 F32 采样点逐位相同。
- `TTS_TEST_MODEL=… RAYON_NUM_THREADS=16 cargo test --locked --release -j 3 -p deepseek-code-tts --lib -- --include-ignored --test-threads=1 --nocapture`：27 项通过，0 忽略。真实权重下 1、8、13、26、100、150 帧均与原始解码器逐位相同，含旧版末块舍入不一致的两种长度。`cargo test --locked --release -p deepseek-code-server --bin dc-server --test tts`：7 项入口、1 项路由通过。Apple 目标 Candle 特性树不变，未在 M2 实机计时。
- Release 服务预热 9.0645 秒，三次 `/api/tts` 请求均为 HTTP 200，耗时 36.2829、40.5883、36.9468 秒，音频 64.64、66.48、63.68 秒，RTF 0.5613、0.6105、0.5802。峰值常驻内存 5.96 GiB。三份读到结尾，「出行」仍有误读。前两份在最低气温处各停顿约一秒。另起服务在 3.003 秒断开长请求，随后的短句 2.4623 秒收到 0.96 秒的 WAV。
- `pnpm docs:build && pnpm docs:check` 通过，`pages=14 sections=45 targets=90 problems=0`。在 1300 和 390 像素宽的视口中，从开头的对照链接跳至波形计算标题，核对全文采样点数、请求中位数、12 张表、16 行请求结果与第十一句计时。整页无横向溢出。仅本地预览。

## 2026-12-14 · 验证 Linux x86-64 十路分段和默认采样修正

对应 [DeepSeek Code `bd86f0fc`](https://github.com/deepseek-code-dev/deepseek-code/commit/bd86f0fc93526dfa3c67eb94cdedee5a48cb48f8)。[第 4 章第 3 篇](docs/zh/04_operations/03.md)补充断点选择、采样对照、停顿和整段请求实测，沿用同一份 268 字符的中文预报。未发布原文或音频。

- 比较 `be0cf644` 与十路版，16 线程，固定种子 42 和 17。`Model::synthesize` 分别从 52.1276、54.1949 秒降到 48.7973、45.7226 秒，生成步数从 150、157 降到 97、97。断点改变后音频略长。八份历史 WAV 回放中只有一份被裁掉 6.24 秒的中间近静音，保留部分逐采样不变。裁剪不计作推理加速。
- 修正默认采样前，十路版两次完整 HTTP 请求为 57.0862 和 110.7444 秒，后者没有逐段记录，原因未确定。另做 100 个等概率候选、2,048 次抽样的对照，确认未指定种子时的偏差。只改 Linux 合批多段的隐式种子，保留单段请求和显式种子。
- `TTS_TEST_MODEL=… RAYON_NUM_THREADS=16 cargo test --locked --release -j 3 -p deepseek-code-tts --lib -- --include-ignored --test-threads=1 --nocapture`：25 项通过、0 忽略，含真实权重、1–11 句 PCM 逐采样对照、种子、断句、静音、取消和共享帧上限。`cargo test --locked --release -j 2 -p deepseek-code-server --bin dc-server --test tts`：7 项入口、1 项路由通过。Apple 目标的 `cargo tree --locked --target aarch64-apple-darwin -p deepseek-code-tts -e features -i candle-core@0.11.0` 与优化前相同，未在 M2 上重新计时。
- `cargo build --release --locked -j 3 -p deepseek-code-server --bin dc-server` 后，本机隔离服务短句预热 7.2768 秒。三次 `/api/tts` 全文请求均为 HTTP 200，分别耗时 47.6441、46.9083、44.1643 秒，音频 66.16、65.12、63.84 秒，RTF 0.7201、0.7203、0.6918，峰值常驻内存 5.92 GiB。按 100 毫秒窗口检查均无连续一秒低于 −45 dBFS 的区间。三份都读到末句，仍有「出行」误读。另启服务在 3.003 秒断开长请求，随后的短句 2.5843 秒收到 0.96 秒的 WAV。
- `pnpm docs:build && pnpm docs:check` 通过，`pages=14 sections=41 targets=86 problems=0`。本地预览 1300 和 390 像素宽的视口均能从正文跳至分段、默认采样和四路与八路对照。检查 11 张表、6 个论文链接和本轮提交链接；宽表可滚至第十一句，整页无横向溢出。未部署线上站点。

## 2026-12-14 · 验证 Linux x86-64 八路合并与成对查询

对应 [DeepSeek Code `be0cf644`](https://github.com/deepseek-code-dev/deepseek-code/commit/be0cf6443b075703e45a94f2809c01f4592447e5)。[第 4 章第 3 篇](docs/zh/04_operations/03.md)分别记录固定输出、完整服务及算子实验。仍用 268 字符的同一篇预报，未发布原文或音频。

- 同一个独立程序分别预热 `7e9a02d9` 和 `be0cf644`，`seed=42`、`RAYON_NUM_THREADS=16`。`Model::synthesize` 从 66.1231 秒降至 52.2016 秒。791 帧、63.28 秒、1,518,720 个 F32 采样点，逐位差异为 0。
- 单句预热没有覆盖多段拼接时的非连续值矩阵。复现并修复八路 HTTP 503，补充了按时间排列的值矩阵回归测试。`TTS_TEST_MODEL=… RAYON_NUM_THREADS=16 cargo test --locked --release -j 3 -p deepseek-code-tts --lib -- --include-ignored --test-threads=1 --nocapture` 最终测试输出为 21 项通过，0 忽略。含 1–9 条短句与原流式 PCM 逐采样对照、第九句补位、帧上限、取消。`cargo test --locked --release -j 1 -p deepseek-code-server --bin dc-server --test tts` 最终输出为 7 项入口和 1 项路由通过。后台任务曾因暂停报告退出 148，结果按恢复后各测试程序的最终输出记录。
- `cargo build --release --locked -j 2 -p deepseek-code-server --bin dc-server` 完成后，同一服务预热一次，连续两次请求 `/api/tts` 均返回 HTTP 200，累计峰值常驻内存 6.39 GiB。第一次用时 70.5367 秒，音频 80.24 秒，RTF 0.8791，23.5–30.7 秒有明显停顿；第二次用时 56.8073 秒，音频 70.80 秒，RTF 0.8024，无连续一秒低于 −45 dBFS 的区间。两次都读到结尾，「出行」仍有误读。另测长请求 3 秒后断开，立即发送短句，2.4286 秒收到 0.96 秒的 WAV。
- `cargo tree --locked --target aarch64-apple-darwin -p deepseek-code-tts -e features -i candle-core@0.11.0` 与优化前相同。未在 M2 实机重新计时。
- `pnpm docs:build && pnpm docs:check` 通过，`pages=14 sections=37 targets=82 problems=0`。浏览器在 1300 和 390 像素视口中从开头跳转到固定种子对照，正文有 8 张表、6 个论文链接以及四路版和八路版的提交链接，无失效页内锚点或整页横向溢出。只做本地预览。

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
