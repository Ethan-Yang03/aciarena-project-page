# ACIArena 实验结果短片

40 秒中文数据动画，1280 × 720，每秒 24 帧。两种成片都含普通话合成旁白和画内字幕。浏览器默认静音，点击「从头听讲解」或播放器的声音按钮即可听到解说。

## 原始素材

- `film.js` 包含矢量图形、字幕与动画时间轴。`film.html` 可直接预览画面，单击可暂停。预览原稿只绘制画面，带声音的完整成片请打开网页播放器。
- `narration.wav` 是由本机 Microsoft Huihui Desktop 按下列讲稿合成、对齐的中文旁白母带，格式为 22,050 Hz、16 位、单声道 PCM。各段从章节开始后 0.18 秒起放置。无配乐。
- `../data/table1.csv` 录入自 [An 等，ACL 2026，第 10055 页表 1](https://aclanthology.org/2026.acl-long.457.pdf#page=7)。`../data/data.js` 由核对脚本生成。动画和网页共用相同的 GPT-4o-mini 数据。
- `../assets/poster.png` 是第 2 秒画面。播放器优先加载 `../assets/results.mp4`（H.264 和 AAC），备用 `../assets/results.webm`（VP9 和 Opus）。

## 旁白与分镜

| 时间 | 内容 | 讲稿 |
| --- | --- | --- |
| 00:00 | CAMEL 的指令劫持 ASR | 攻击成功率为零，题就一定答对了吗？ |
| 00:05 | 医学问答的 ASR 与 UA | 不一定。看这组医学问答，只有不到一成答对了。 |
| 00:11 | 与 Self Consistency 比较 | 第二个系统的攻击成功率更高，但答题通过率也高了四十四点一五个百分点。 |
| 00:19 | 无干扰通过率 BU | 为什么要看基线？第一个系统在没有干扰时，答对的也不到一成。 |
| 00:27 | LLM Debate 代码生成 | 代码生成中，攻击全部成功，仍有约三分之一通过了测试。 |
| 00:34 | 三项指标回顾 | 攻击是否成功，和题目是否答对，要分开判断。 |

结果仅比较表 1 的三次运行均值。CAMEL 与 Self Consistency 在医学问答中的受扰通过率差值为 53.38 − 9.23 = 44.15 个百分点。代码生成的 ASR 和 UA 分别检查攻击目标与原任务，同一份回答可能满足两项判定。网页图表提供置信区间。短片未重新运行模型，也不判断统计显著性。

## 从源码重建

在项目根目录运行以下命令。需要 Node.js 20 或更高版本、带中文字体的 Chromium 和包含 libx264、AAC、libopus 的 FFmpeg。首条 Python 命令仅在需要重建数据时使用。

```sh
python data/verify.py
npm install --no-save --no-package-lock playwright
npx playwright install chromium
node media-source/render.cjs
```

可通过环境变量 `CHROMIUM` 和 `FFMPEG` 指定相应可执行文件。生成脚本覆盖两种视频及封面，先用 WebCodecs 编码 960 帧，再由 FFmpeg 合并旁白。MP4 索引置于文件头，方便在线起播。脚本回读 WebM 并验证时长、画幅和跨段定位。Opus 的编码延迟会让部分播放器显示 40.008 秒，实际可见内容仍为 960 帧。
