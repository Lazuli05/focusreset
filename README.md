# Focus Reset

[Open the live app](https://lazuli05.github.io/focusreset/) or open dist/index.html locally. The static files in dist need no build step. Wake lock support depends on the browser and requires a secure context.

## Tests

Run from the workspace root with Edge installed.

```sh
npm install --no-save --package-lock=false playwright-core
node tests/verify.cjs
```

The browser checks save screenshots in tests, exercise both durations for each routine, change focus and break lengths, check saved settings, advance timer deadlines and check the transition to a break. Audio tests sample the Web Audio signal for all three mixes. They do not verify speaker playback or measure health outcomes.

## Deployment

GitHub Pages serves the root of main on Lazuli05/focusreset. The local master branch keeps the static files under dist. After committing changes, publish the dist subtree with `git subtree push --prefix=dist origin main`. Only files under dist go live.

### Connecting unscroll.study

1. [Verify the domain](https://github.com/settings/pages) using the TXT record GitHub generates. Keep that record.
2. Save unscroll.study in [repository Pages settings](https://github.com/Lazuli05/focusreset/settings/pages) just before switching DNS. GitHub adds a CNAME file to main and redirects the default URL.
3. At the DNS host, replace parking records with the [GitHub Pages apex A records](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site) and point www via CNAME to lazuli05.github.io. Preserve mail and verification records. Enable Enforce HTTPS once the certificate is ready.
4. Before the next local release, with a clean working tree on master, run `git subtree pull --prefix=dist origin main` to incorporate the GitHub-created CNAME file. Verify dist/CNAME contains unscroll.study. Keep that file in future releases and avoid force pushes.

## Evidence and timing

The research section in dist/index.html links studies and explains the limits of each adaptation. The 90 and 180 second totals include a suggested 10 or 15 seconds for deciding on the first action. The final step waits for explicit input. Active typing on the planning screens may extend them by a few seconds. Optional notes are ephemeral. Preferences and daily totals use localStorage.
