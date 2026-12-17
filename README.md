# unscroll.study

[Open the live app](https://unscroll.study/) or run `python -m http.server 8080 --directory dist` and open http://localhost:8080. See [the public README](dist/README.md) for StudyPulse, sync, privacy and Firebase build instructions. The static files in dist need no build step. Wake lock support depends on the browser and requires a secure context.

## Tests

Run from the workspace root with Edge installed.

```sh
npm install --no-save --package-lock=false playwright-core
node tests/verify.cjs
node tests/study.cjs
```

The browser checks save screenshots in tests, exercise both durations of the guided reset, change focus and break lengths, check saved settings, advance timer deadlines and check the transition to a break. Audio tests sample the Web Audio signal for all three mixes. They do not verify speaker playback or measure health outcomes.

## Deployment

GitHub Pages serves the root of main on Lazuli05/focusreset. The local master branch keeps the static files under dist. After committing changes, publish the dist subtree with `git subtree push --prefix=dist origin main`. Only files under dist go live.

### Custom domain

GitHub Pages serves unscroll.study and redirects www to the main domain. Preserve dist/CNAME when deploying.

## Evidence and timing

The research section in dist/index.html links studies and explains the limits of each adaptation. The 90 and 180 second totals include a suggested 10 or 15 seconds for deciding on the first action. The final step waits for explicit input. Preferences and daily totals use localStorage.
