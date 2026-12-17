# Focus Reset

[Open the live app](https://lazuli05.github.io/focusreset/) or open dist/index.html locally. The four files in dist need no build step. Wake lock support depends on the browser and requires a secure context.

## Tests

Run from the workspace root with Edge installed.

```sh
npm install --no-save --package-lock=false playwright-core
node tests/verify.cjs
```

The browser checks save screenshots in tests, exercise both durations for each routine, advance timer deadlines, and check the transition to a break. They do not measure health outcomes or verify audible playback.

## Deployment

GitHub Pages serves the root of main on Lazuli05/focusreset. The local master branch keeps the static files under dist. After committing changes, publish the dist subtree with `git subtree push --prefix=dist origin main`. Only files under dist go live.

## Evidence and timing

The research section in dist/index.html links studies and explains the limits of each adaptation. The 90 and 180 second totals include a suggested 10 or 15 seconds for deciding on the first action. The final step waits for explicit input. Active typing on the planning screens may extend them by a few seconds. Optional notes are ephemeral. Preferences and daily totals use localStorage.
