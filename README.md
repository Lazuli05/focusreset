<p align="center">
  <img src="docs/icon.svg" alt="unscroll.study icon" width="88">
</p>

<h1 align="center">unscroll.study</h1>

<p align="center">
  <b>Close the feed, choose one small task and see how your study time adds up.</b><br>
  Vanilla JavaScript · Canvas · Web Audio · StudyPulse · Optional Firebase sync
</p>

<p align="center">
  <a href="https://unscroll.study/"><b>🌐 Open unscroll.study</b></a>
  &nbsp;·&nbsp; Desktop &amp; Mobile &nbsp;·&nbsp; Free &nbsp;·&nbsp; Guest mode
</p>

<p align="center">
  <a href="https://unscroll.study/"><img src="docs/dashboard.png" alt="The Quick reset beside a 15-minute Pomodoro with Draw the circuit for problem 4 as the first step"></a>
</p>
<p align="center"><sub>Quick reset and Pomodoro with a sample task. Start with either one.</sub></p>

---

## Highlights

- **[Study tracker](https://unscroll.study/#study)** — Switch views mid-session without restarting your Pomodoro. Track a daily goal, review your timeline or start a guided reset from the dashboard.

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

### Study tracker

![StudyPulse dashboard with sample study time and focus data](docs/study.png)

The **activity ring** shows study time in the center. The colors show how much of the selected day’s tracked time went to studying, distraction, neutral activity and idle time. The ring and timeline use this device’s log because neutral and idle time stay local. The goal bar includes synced study time.

Choose **Study tracker** to see your last seven days. Open **Daily log → History** for earlier dates. Start a Pomodoro to log focus time manually. On supported desktop browsers, **Start Screen Tracking** asks you to share your entire screen. The tracker reads the macOS menu bar, a browser address bar or a Windows title bar to name the app or website in front, such as **Claude** (the desktop app) or **claude.ai** (a browser tab). **Breakdown → Apps & sites** lists each one with the time spent. Mark any of them **Studying**, **Neutral** or **Distraction**, and earlier time on that app updates too. Unmarked apps are guessed from on-screen words.

**Focus %** divides study time by study plus distracted time. One hour of studying and 12 minutes distracted gives 83%. Idle, neutral and break time stay out of the calculation. Screen tracking treats the Unscroll dashboard itself as neutral. A timer alone counts active focus minutes as studying, so a timer-only day can show 100%. This is an estimate based on logged activity.

In Study tracker mode, the browser tab shows your current status and today's cumulative study time, even when you are browsing an earlier day. A running Pomodoro or break takes priority. Pause the countdown to see the tracker again.

### Sync & friends

1. Choose **Sync & friends**, enter a display name and select **Create my study ID**. This brings the current guest log into your new profile.
2. Use **My profile → See ID again** to copy the same private ID on a signed-in browser. Creating a profile or entering its ID saves the code locally until sign-out or clearing site data. Earlier profiles need to sign in once with the original ID to enable this. Keep a backup, since anyone with the ID can sign in and there is no email recovery. Using it on another device loads your history and keeps that browser's guest log separate.
3. Share only your **public friend code**. Paste a friend's code to send a request. Once accepted, both people can read each other's daily totals. Either person can remove the connection.
4. Compare **Today** and **This week**. Rankings use total study time. Weekly focus uses combined seconds from Monday through today. Each device records dates locally, and simultaneous sessions on two devices add together.

### Focus Reset

| Step | Quick | Full |
| --- | ---: | ---: |
| Write down what’s on your mind (optional) | your pace | your pace |
| Silence alerts and close feeds | 10s | 15s |
| Follow the breathing circle | 30s · 3 breaths | 60s · 6 breaths |
| Look away or close your eyes | 20s | 45s |
| Rest your gaze on one dot | 20s | 45s |
| Choose your first action | 10s | 15s |

The first step holds up to five worries or tasks. They appear under your first step on the timer card, where you can check each one off. The last row is a suggested planning window. Choose **Start focus** to start a Pomodoro. On a phone, **I’ll turn my phone off and start** lets you finish without a timer. You turn the phone off yourself.

The breathing cue borrows from [Balban et al.’s study of structured breathing](https://pubmed.ncbi.nlm.nih.gov/36630953/). The first-step prompt pairs a cue with an action, a technique called an [implementation intention](https://doi.org/10.1080/10463283.2024.2334563). The studies tested individual techniques. The exact 90-second and three-minute routines haven’t been validated as a whole. [Read why each step helps, plus a few focus tips](https://unscroll.study/#science).

### Under the Hood

- **Timing** — The app calculates time left from a target timestamp. When a background tab wakes up, the clock catches up without counting missed ticks.
- **Audio** — The Web Audio API generates stereo noise, soft raindrops and gentle gusts locally. The filters start with samples from the end of each noise buffer to avoid a dip at the loop boundary.
- **Artwork** — A seeded Canvas drawing builds the night sky, mountain ridges, trees and lake reflections from scratch.

---

## Quick Start

Open [unscroll.study](https://unscroll.study/) or run a local copy with Git.

```sh
git clone https://github.com/Lazuli05/focusreset.git
cd focusreset
python -m http.server 8080
```

Open [localhost:8080](http://localhost:8080/). No package install or build step is required. Screen wake lock depends on browser support and a secure context.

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
tracker.js   StudyPulse activity classification and local timeline
appid.js     Names the app or website from the top of a shared screen
workspace.js View switching, daily history and leaderboards
pulse.css    Tracker dashboard styling
workspace.css Navigation, sync and daily log styling
cloud.js     Firebase source, compiled into cloud.bundle.js
firestore.rules  Profile, friendship and daily total access rules
docs/        Project icon and screenshots
CNAME        GitHub Pages custom domain
```

---

## Privacy & Data

Guest history, detailed activity, preferences and short OCR excerpts stay in browser storage. Signing out leaves local history on the device. Screen sharing is optional. The browser downloads Tesseract.js and language files for text recognition and processes frames locally.

With sync enabled, Firebase Authentication manages the session. Firestore stores a display name, friend links and daily study and distraction seconds keyed by date and a random device ID. Signed-in users who know your code can look up your nickname. Accepted friends can read daily totals across your history. Screenshots, OCR text, tasks and active countdowns do not sync.

### Self-hosting with Firebase

The checked-in bundle targets the live project. For a separate instance, create a Firebase web app, enable email/password authentication and create a Firestore database. Replace `firebase-config.json` with your web configuration. Never include service account credentials. The app derives a login alias and password from the random private ID. Rebuild after changing the config or cloud source and deploy the rules to your own project.

```sh
npm install --no-save --package-lock=false firebase@13.5.1 esbuild@0.28.2
npx esbuild cloud.js --bundle --minify --format=iife --global-name=StudyCloud --outfile=cloud.bundle.js
firebase deploy --only firestore:rules --project YOUR_PROJECT_ID
```
