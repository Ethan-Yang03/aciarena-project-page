# ACIArena 实验结果解读短片

`assets/results.webm` 为原创的 40 秒静音动画。视频含中文字幕，采用 VP9 编码，画幅为 1280 × 720，帧率为 24 fps。`assets/poster.png` 是第 2 秒的画面。在线播放优先使用 `assets/results.mp4`，保留 WebM 备用。

## 原始素材与数据

`film.html` 可直接用浏览器打开预览，点击画面可暂停或继续。`film.js` 包含手绘图形、字幕、时间轴、原始数值和差值计算。图形使用 Canvas 2D 绘制。无需外部图片、音频或大模型服务。

数据来自 [An 等人，ACL 2026，表 1，第 10055 页](https://aclanthology.org/2026.acl-long.457.pdf#page=7)，取 GPT-4o-mini 的指令劫持测试均值。BU 是无干扰时的任务通过率，UA 是受干扰时的任务通过率，ASR 是攻击成功率。

| 开始时刻 | 画面内容 |
| --- | --- |
| 00:00 | 医学问答中攻击成功率为零，原任务就完成了吗？ |
| 00:05 | CAMEL 与 Self Consistency 的 ASR 分别为 0.00% 和 15.19%。 |
| 00:11 | 两个系统的 UA 分别为 9.23% 和 53.38%，相差 44.15 个百分点。 |
| 00:19 | 对照两者的 BU，分别为 7.33% 和 61.33%。 |
| 00:27 | 代码生成中，LLM Debate 的 ASR 为 100.00%，UA 为 34.22%，这两项指标并不互补。 |
| 00:34 | 回顾三个指标所对应的问题。 |

视频只比较论文披露的均值，不判断差异是否有统计显著性。论文表 1 同时列出了各项数值的波动范围。

## 重新导出视频

正常浏览网页或播放视频无需安装任何工具。如需修改并重新导出，在装有中文字体的计算机上安装 Node.js 20 或更高版本。在项目根目录运行以下命令。

```sh
npm install --no-save --no-package-lock playwright
npx playwright install chromium
node media-source/render.cjs
ffmpeg -i assets/results.webm -an -c:v libx264 -pix_fmt yuv420p -profile:v high -level:v 3.1 -crf 19 -preset slow -threads 4 -g 48 -movflags +faststart assets/results.mp4
```

最后一行需要 FFmpeg。它将播放器读取的索引放到 MP4 开头，让浏览器可以边加载边播放。已有同名视频时，请先保留所需版本。

已有可用的 Chromium 时，可以将环境变量 `CHROMIUM` 设为其可执行文件的完整路径，跳过下载步骤。生成脚本会替换上述视频和封面。它通过 Chromium WebCodecs 逐帧编码，写入关键帧索引，再打开文件验证画幅、时长和跨章节定位。不同系统的中文字体及编码器版本可能造成细微差别。
