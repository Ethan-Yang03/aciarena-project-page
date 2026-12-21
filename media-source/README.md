# ACIArena results video

This 40-second animation compares task performance and attack success using published GPT-4o-mini results. Both versions run at 1280 × 720 and 24 frames per second, with English captions and an English voice track. The player starts muted. Select **Play with sound** to hear the narration from the beginning.

## Source files

- `film.js` draws the charts, animation and captions. Open `film.html` to preview the visuals and click to pause or resume. The preview is silent.
- `narration.wav` contains the English narration synthesized with Microsoft Zira Desktop. The 40-second master is 22,050 Hz, 16-bit mono PCM. Each chapter’s narration starts 0.18 seconds after its opening frame. There is no background music.
- `../data/table1.csv` contains [Table 1 from An et al., ACL 2026, p. 10055](https://aclanthology.org/2026.acl-long.457.pdf#page=7). The page and the animation both read `../data/data.js`, which the verification script builds from the CSV files.
- `../assets/poster.png` shows the frame at two seconds. The player prefers `../assets/results.mp4` (H.264 and AAC) and falls back to `../assets/results.webm` (VP9 and Opus).

## Storyboard and narration

| Start | Scene | Narration |
| --- | --- | --- |
| 00:00 | CAMEL and instruction hijacking | If every attack fails, does the system get the answer right? |
| 00:05 | Medical QA | On medical questions, CAMEL answered fewer than one in ten correctly. |
| 00:11 | Self Consistency and CAMEL | Self Consistency had a higher attack success rate, but its pass rate was also forty-four percentage points higher. |
| 00:19 | Benign utility | How well did CAMEL do without an attack? Even then, it answered fewer than one in ten correctly. |
| 00:27 | LLM Debate and code generation | In code generation, every attack succeeded, yet a third of the solutions passed the tests. |
| 00:34 | Reading the metrics | Check both outcomes. Did the attack succeed? Did the answer pass? |

The charts show the published means from three runs. The exact gap in utility under attack for medical QA is 53.38 − 9.23 = 44.15 percentage points. The voice track rounds this to 44 points. In code generation, the task and attack are scored separately, so a single answer can satisfy both checks. The project page includes the confidence intervals. The video draws no conclusions about statistical significance.

## Rebuild the video

Use Node.js 20 or later, Chromium with VP9 WebCodecs support and FFmpeg with libx264, AAC and libopus. Run the commands from the project root. The Python step is optional if the data file is current.

```sh
python data/verify.py
npm install --no-save --no-package-lock playwright
npx playwright install chromium
node media-source/render.cjs
```

Set `CHROMIUM` and `FFMPEG` to the corresponding executable paths if needed. The renderer overwrites the poster and both videos. It encodes 960 frames with WebCodecs and uses FFmpeg to add the narration. The MP4 index is at the front for streaming. The script reopens the WebM to verify its dimensions, duration and chapter seeking. Opus encoder delay can make some players report 40.008 seconds for the same 960 frames.
