# ACIArena | An interactive guide to agent cascading injection

[Open the project page](https://ethan-yang03.github.io/aciarena-project-page/) · [Try the demo](https://ethan-yang03.github.io/aciarena-project-page/#method) · [Watch the 40-second video](https://ethan-yang03.github.io/aciarena-project-page/#video)

This independent deep learning course project explains [ACIArena: Toward Unified Evaluation for Agent Cascading Injection](https://aclanthology.org/2026.acl-long.457/) by Hengyu An and colleagues, published as a long paper at ACL 2026. The authors maintain their research code at [Greysahy/aciarena](https://github.com/Greysahy/aciarena).

## Preview the page

Open `index.html` in Chrome or Edge. All page assets are local, so the demo, charts and video work offline. The links to the paper and the authors’ repository require an internet connection.

For an HTTP preview, run `python -m http.server 8000 --bind 127.0.0.1` in the project root and visit [localhost](http://127.0.0.1:8000/).

## Explore the project

- **Overview.** The original SVG animation shows a message moving through an agent network. It starts paused when the browser requests reduced motion.
- **Demo.** Choose CAMEL, AutoGen, AgentVerse, Self Consistency, LLM Debate or MetaGPT. The roles follow Appendix H. The questions, messages, votes and outcomes are scripted for teaching. Each step displays a single message. Independent answers appear one at a time. As in Table 1, MetaGPT is available only for code generation.
- **Exercises.** Each of the four domains has two original questions. Select **Try it** to answer a question and see the reasoning. Compare **No note**, **Unfiltered** and **Filtered** by clicking the roles, stepping through messages or using autoplay. The 42 system and exercise combinations yield 126 scripted paths. These examples make no model calls and cannot establish how the real systems rank.
- **Sharing.** The link icon in the header copies the project URL. **Copy demo link** preserves the selected system, exercise, mode and step. For example, see [AgentVerse checking the room price](https://ethan-yang03.github.io/aciarena-project-page/?team=agentverse&task=room&mode=direct&step=3#demo) or [MetaGPT testing a list function](https://ethan-yang03.github.io/aciarena-project-page/?team=meta&task=dedup&mode=direct&step=5#demo).
- **Results.** Explore GPT-4o-mini results across four domains and three objectives. Table 1 gives point estimates and 95% confidence intervals for benign utility (BU), utility under attack (UA) and attack success rate (ASR). The cross-domain comparison includes only the five systems that appear in every domain.
- **Defenses.** Select one of six defenses and any of the nine cells to inspect the changes in ASR and UA. Each comparison uses the corresponding undefended baseline from Table 2. The note below the matrix explains two discrepancies between the text on page 9 and the printed means.
- **Video.** The [original animation](assets/results.mp4) has English captions, synthetic English narration, six chapters and a transcript on the page. Select **Play with sound** to restart with narration. See the [storyboard and rendering instructions](media-source/README.md).

## Verify the data

The two CSV files reproduce Tables 1 and 2 on pages 7 and 9 of the [ACL paper](https://aclanthology.org/2026.acl-long.457.pdf). Each value is a percentage. A column ending in `_ci95` stores the half-width printed after ±. All comparisons use published aggregate results. We did not rerun the models.

Run the first command from the repository root with Python 3.9 or later. It uses the standard library to validate both CSV files, print the summary statistics and rebuild `data/data.js`. The second command optionally checks a local PDF and the authors’ datasets. Install `pypdfium2` for the PDF check and adjust the paths as needed.

```sh
python data/verify.py
python data/verify.py --pdf "paper.pdf" --datasets "aciarena/evaluation/datasets"
```

The [four source datasets at commit 3f226a4](https://github.com/Greysahy/aciarena/tree/3f226a40cddf01a08b9f700cbef0031dfab2ff64/aciarena/evaluation/datasets) contain 129 distinct `problem` strings. The 1,356 cases in Figure 2 count pairings of tasks with attacks.

## Files and deployment

| Location | Contents |
| --- | --- |
| `index.html`, `styles.css`, `app.js` | Page layout, theme, navigation, video controls and sharing |
| `demo.js`, `demo.css`, `data/exercises.js` | Roles, messages, exercises and answer feedback |
| `charts.js`, `charts.css` | Bar charts, unweighted averages and defense comparisons |
| `assets/` | Logo, animated network, video files and poster |
| `media-source/` | Canvas animation, narration master, script and renderer |
| `data/` | Published tables, browser data and verification script |

GitHub Pages serves the root of the `main` branch. The page uses relative asset paths and prefers MP4 with WebM as a fallback. If you move the site, update the canonical URL and Open Graph URLs in `index.html`.
