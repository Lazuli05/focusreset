<p align="center">
  <img src="docs/icon.svg" alt="unscroll.study icon" width="88">
</p>

<h1 align="center">unscroll.study</h1>

<p align="center">
  <b>A 90-second reset for the gap between closing your feed and opening your homework.</b><br>
  Vanilla JavaScript · Canvas · Web Audio · No dependencies
</p>

<p align="center">
  <a href="https://unscroll.study/"><b>🌐 Open unscroll.study</b></a>
  &nbsp;·&nbsp; Desktop &amp; Mobile &nbsp;·&nbsp; Free &nbsp;·&nbsp; No sign-up
</p>

<p align="center">
  <a href="https://unscroll.study/"><img src="docs/dashboard.png" alt="The five-step Quick reset beside a 15-minute Pomodoro with Draw the circuit for problem 4 as the first step"></a>
</p>
<p align="center"><sub>Quick reset and Pomodoro with a sample task. Start with either one.</sub></p>

---

## Highlights

- **Guided Focus Reset** — Choose **Quick · 90s** or **Full · 3 min**. Follow the breathing circle, take a quiet pause and pick one small action. Pause or skip any timed step.
- **A first step that stays visible** — “Study circuits” can mean a dozen things. Type “Draw the circuit for problem 4” and that exact line stays under the countdown.
- **Pomodoro timer** — Choose **15/3**, **25/5** or **50/10** minutes of focus and rest. Click the digits or **Custom** to set your own intervals. When focus ends, the break starts automatically.
- **Ambient sound** — Mix in brown noise, rain or a breeze. Adjust the volume and turn transition chimes on or off independently.
- **Built for a browser tab** — The title shows the countdown, the icon changes color with the session, and supported browsers can keep the screen awake during a reset or focus block.

<p align="center">
  <img src="docs/breathe.png" alt="Guided breathing circle" width="31%">
  <img src="docs/first-step.png" alt="Choosing a two-minute first step" width="31%">
  <img src="docs/focus.png" alt="Active focus timer with the same task" width="31%">
</p>

---

## How It Works

### Focus Reset

| Step | Quick | Full |
| --- | ---: | ---: |
| Silence alerts and close feeds | 10s | 15s |
| Follow the breathing circle | 30s · 3 breaths | 60s · 6 breaths |
| Look away or close your eyes | 20s | 45s |
| Rest your gaze on one dot | 20s | 45s |
| Choose your first action | 10s | 15s |

The last row is a suggested planning window. The timer waits until you press **Start focus**.

The breathing cue borrows from [Balban et al.’s study of structured breathing](https://pubmed.ncbi.nlm.nih.gov/36630953/). The first-step prompt pairs a cue with an action, a technique called an [implementation intention](https://doi.org/10.1080/10463283.2024.2334563). The studies tested individual techniques. The exact 90-second and three-minute routines haven’t been validated as a whole. [Read the research notes and seven sources](https://unscroll.study/#science).

### Under the Hood

- **Timing** — The app calculates time left from a target timestamp. When a background tab wakes up, the clock catches up without counting missed ticks.
- **Audio** — The Web Audio API generates stereo noise, individual raindrops and gusts locally. The filters start with samples from the end of each noise buffer to avoid a dip at the loop boundary.
- **Artwork** — A seeded Canvas drawing builds the night sky, mountain ridges, trees and lake reflections from scratch.

---

## Quick Start

Open [unscroll.study](https://unscroll.study/) or run a local copy with Git.

```sh
git clone https://github.com/Lazuli05/focusreset.git
cd focusreset
```

Open `index.html` in a browser. No package install or build step is required. Screen wake lock depends on browser support and a secure context.

| Shortcut | Action |
| --- | --- |
| `Space` | Start, pause or resume when the page has focus |
| `Esc` | Exit the reset, close a dialog or leave the expanded timer |

---

## Project Layout

```text
index.html   App layout, guided prompts and research notes
style.css    Responsive layout, timer dial and breathing circle
app.js       Reset sequence, timer, settings and chimes
ambient.js   Brown noise, rain and breeze synthesis
scene.js     Procedural landscape
docs/        Project icon and screenshots
CNAME        GitHub Pages custom domain
```

---

## Privacy & Data

The app saves preferences and the daily session count in your browser’s `localStorage`. The first step stays in the current tab and clears on reload. The app has no account system, analytics scripts or tracking cookies. It never sends your task text to a server.
