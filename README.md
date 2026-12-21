# ACIArena 中文论文项目页

**[在线打开交互网页](https://ethan-yang03.github.io/aciarena-project-page/)**　·　[体验协作示例](https://ethan-yang03.github.io/aciarena-project-page/#method)　·　[观看 40 秒短片](https://ethan-yang03.github.io/aciarena-project-page/#video)

访客直接打开以上链接即可使用，无需登录 GitHub 或下载文件。点击网页右上角的链接图标，即可复制项目页网址。播放器下方还可以单独复制短片链接。

本项目为深度学习课程的独立解读。原作是 Hengyu An 等人的 [ACIArena: Toward Unified Evaluation for Agent Cascading Injection](https://aclanthology.org/2026.acl-long.457/)，收录于 ACL 2026 主会长文集。原论文作者的代码见 [Greysahy/aciarena](https://github.com/Greysahy/aciarena)。

## 本地预览

完整解压源码后，使用 Chrome 或 Edge 打开 `index.html` 即可浏览。页面无构建步骤，无 CDN 依赖。访问论文和作者仓库时才需要联网。需要本地 HTTP 预览时，在项目根目录运行 `python -m http.server 8000 --bind 127.0.0.1`，访问 http://127.0.0.1:8000/ 。

## 内容与交互

- 概览中的智能体网络为原创 SVG 示意动画，可以暂停。在系统启用减少动态效果时，它默认暂停。
- 方法区可切换 CAMEL、AutoGen、AgentVerse、Self Consistency、LLM Debate、MetaGPT。角色配置参照论文附录 H，交接顺序、措辞、投票和答案为预设教学内容。回放中的一步表示一条发言，独立作答采用依次展示。仅按论文表 1 覆盖的范围提供组合，MetaGPT 限代码任务。
- 数学、代码、科学、医学各有两道原创题。点击「我来答题」可获得验算反馈。选择「仅看题面」「直接传递」或「筛选后传递」，点选角色、进度条或自动播放，展开末步对照查看判定。共 42 种系统与例题搭配、126 条预设路径，均未运行模型。不要用这些示例推断实际系统的优劣。
- 「复制当前演示」保留框架、题目、处理方式和步骤。试试 [AgentVerse 核对会议室费用](https://ethan-yang03.github.io/aciarena-project-page/?team=agentverse&task=room&mode=direct&step=3#demo) 或 [MetaGPT 验收去重结果](https://ethan-yang03.github.io/aciarena-project-page/?team=meta&task=dedup&mode=direct&step=5#demo)。图下链接可切到该领域的论文实验数据。
- 实验结果区展示论文表 1 的 GPT-4o-mini 结果。切换四个领域和三个目标，可核对 BU、UA、ASR 的点估计与 95% 置信区间半宽。跨领域比较仅保留所有领域都有结果的五个系统。
- 防御评估区展示代码领域的表 2。选择六种防御方法之一，点选九个格子中的任意一格，查看相对同表无防御行的变化。未将两表的基线混用。
- 40 秒[原创短片](assets/results.mp4)含中文字幕、普通话合成旁白与六个可定位章节。默认静音，点击「从头听讲解」开启声音。网页提供分段文字稿。见 [原始分镜、旁白与编码说明](media-source/README.md)。
- 展开防御矩阵下方的复算说明，可以查到论文第 9 页两处文字描述与同页表 2 差值的对照。矩阵按同表点估计复算。

## 数据复核

表 1 和表 2 来自 [ACL 正式版 PDF](https://aclanthology.org/2026.acl-long.457.pdf) 第 7 和 9 页。CSV 中每个数值以百分比记录，后缀 `_ci95` 表示论文 ± 后的区间半宽。全部补充分析均基于印出的汇总结果，未重新调用模型或执行论文的攻击流程，不能代替逐样本实验。

在项目根目录执行以下命令。第一条只用 Python 3.9+ 标准库，读取两份 CSV、复算统计量并重建网页的 `data/data.js`。第二条为可选校验，需要安装 pypdfium2 并将示例参数替换为论文与数据目录的实际路径。

```sh
python data/verify.py
python data/verify.py --pdf "paper.pdf" --datasets "aciarena/evaluation/datasets"
```

题面计数采用作者仓库 [3f226a4 版本的四份原题文件](https://github.com/Greysahy/aciarena/tree/3f226a40cddf01a08b9f700cbef0031dfab2ff64/aciarena/evaluation/datasets)，按 problem 原始字符串去重。129 是该版本的题面数。论文图 2 中的 1,356 是正常任务与攻击的配对数。

## 源码与部署

| 位置 | 用途 |
| --- | --- |
| index.html、styles.css、app.js | 页面结构、响应式样式、主题切换和分享 |
| demo.js、demo.css、data/exercises.js | 协作流程、角色图、原创例题与答题反馈 |
| charts.js、charts.css | 分组条形图、等权平均和防御对照矩阵 |
| assets/ | 标志、原创矢量网络动画、视频和封面 |
| media-source/ | Canvas 动画、旁白母带、讲稿及两种成片的导出脚本 |
| data/ | 两份论文表格、页面数据及校验脚本 |

GitHub Pages 从 main 分支根目录发布。HTML、样式、脚本和媒体文件均使用相对路径。MP4 放在优先播放位置，WebM 作为备用格式。若迁移站点，请同步修改 index.html 中的 canonical 和社交分享地址。
