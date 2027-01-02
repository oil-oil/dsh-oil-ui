<p align="center">
  <a href="https://ui.oiloil.org/en/?utm_source=github&utm_medium=readme&utm_campaign=dsh-oil-ui"><img src="assets/readme/hero.en.webp" alt="dsh-oil-ui — Push DeepSeek's UI design to its limits." width="100%"></a>
</p>

<p align="center">
  <a href="https://ui.oiloil.org/en/?utm_source=github&utm_medium=readme&utm_campaign=dsh-oil-ui">Showcase Gallery</a> ·
  <a href="https://ui.oiloil.org/en/pro/?utm_source=github&utm_medium=readme&utm_campaign=dsh-oil-ui">Oil UI Pro</a> ·
  <a href="https://github.com/oil-oil/oil-ui">Upstream oil-ui</a> ·
  <a href="#installation">Installation</a> ·
  <a href="#native-tools--slash-commands">Native Tools</a> ·
  <a href="README.md">中文文档</a>
</p>

---

**`dsh-oil-ui` is the native [oil-ui](https://github.com/oil-oil/oil-ui) plugin for DeepSeek Harness (`@deepseek-ai/dsh`).**

China mirror: [AtomGit](https://atomgit.com/oil-oil/dsh-oil-ui), synced from GitHub.

It brings the full `oil-ui` design workflow straight into DeepSeek Harness: explore 3 genuinely distinct first-screen directions side by side in a single comparison page, pick the strongest one, and refine the final interface against real browser screenshots, interactive step checks, and multi-viewport captures directly in your working directory.

For the core design workflow and live gallery, see the **[oil-ui repository](https://github.com/oil-oil/oil-ui)** and **[ui.oiloil.org/en](https://ui.oiloil.org/en/?utm_source=github&utm_medium=readme&utm_campaign=dsh-oil-ui)**. This README covers how `dsh-oil-ui` works inside DeepSeek Harness and how it pairs with **Oil UI Pro**.

<p align="center">
  <img src="assets/readme/showcase.en.webp" alt="Built autonomously by DeepSeek Harness + dsh-oil-ui" width="100%">
</p>

All 6 interfaces above (`ARCHON`, `Sonar`, `Tempo 2026`, `Atelier Volders`, `Fonderie Mercier`, and `Vesper`) were designed and built from scratch by `DeepSeek 4.1 Flash` + `dsh-oil-ui` in isolated workspaces from short text prompts—complete with 3-direction comparison pages, interactive states, and responsive checks.

---

## Why a Native Plugin

DeepSeek Harness already ships with native file tools (`read`, `write`, `edit`), shell execution (`bash`), image inspection (`read_image`), and subagents (`subagent`). Wrapping a separate project sandbox or an adapter layer on top forces the model to guess between duplicate file tools and nested directories.

`dsh-oil-ui` is built natively for DeepSeek Harness:

- **Works directly in `cwd`**: No hidden `projects/<uuid>` nesting. HTML, CSS, scripts, and screenshots live right in the current working directory alongside native `read`, `write`, and `read_image`.
- **Registers only the 5 specialized `oil-ui` tools**: Comparison page bundling, headless browser captures & interaction scripts, public-domain media search, AI image generation, and Skill status discovery.
- **Bundles the original public Skill**: Sync only published public `oil-ui` releases, preserving original bytes. Host tool guidance belongs in system prompts, tool descriptions, and the shared host section in `references/tools.md`.

---

## How It Runs in DeepSeek Harness

From a short prompt, the agent runs the full loop—**explore directions → bundle comparison page → build interactive interface → verify on real screenshots**:

<p align="center">
  <img src="assets/readme/proof-archon.webp" alt="ARCHON 3-direction comparison page in DeepSeek Harness" width="100%">
</p>

<p align="center">
  <img src="assets/readme/proof-tempo.webp" alt="Tempo 2026 3-direction mobile comparison page in DeepSeek Harness" width="100%">
</p>

1. Calls `oil_ui_skill_status` to inspect the model-visible Skill. When `skillReady=true`, it loads `activeSkillName` with the native skill tool. Bundled Lite, filesystem Lite, and Pro all use their original instructions; failures surface through `skillLoadWarning`.
2. Builds 3 distinct first-screen candidates in `explore/` and bundles them into a self-contained `style-explorer.html` via `oil_ui_explorer`.
3. Implements the chosen direction in `index.html` (and `screens.html` for multi-screen mobile flows), verifies states, interactions, and responsive viewports with `oil_ui_shoot`, and inspects every capture with `read_image`.

---

## Native Tools & Slash Commands

The plugin registers 5 tools, all resolved relative to the active session's working directory (`cwd`):

| Tool                  | What it does                                                                                                                                                                                                                                                                                                                                                                                         |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `oil_ui_skill_status` | Refreshes Skill status and returns `activeSkillName`, image source, and oiloil balance; also checks for updates                                                                                                                                                                                                                                                                                      |
| `oil_ui_explorer`     | Reads `explore/manifest.json` (normalizing common shorthand fields) and bundles candidate HTML files into a single interactive `style-explorer.html` comparison page                                                                                                                                                                                                                                 |
| `oil_ui_shoot`        | Captures real browser screenshots of local files or URLs: supports custom viewports, 2x zoom crops, multi-state captures (`states`), scripted interactions (`steps`), motion frame sequences (`frames`), optional recordings (`record` / `motion`), and normalized image comparisons (`stitch` items with `matchWidth` / `scale`, plus global `crop`), and built-in console/overflow/contrast checks |
| `oil_ui_media`        | Searches, previews, and downloads public-domain images, museum collections (Met, AIC, Cleveland, Wikimedia, Openverse), video clips, and map tiles                                                                                                                                                                                                                                                   |
| `oil_ui_image`        | Uses local `image-gen` by default (or oiloil first when `preferences.json` sets `image_tool: "oiloil"`), falling back automatically when unavailable, unauthenticated, out of credits, or beyond oiloil limits; supports requested resolutions and reports the saved path on format mismatch                                                                                                         |

It also registers 3 `oil-ui-` slash commands in the composer (namespaced to avoid collisions with other `oil-*` Skills):

| Command                   | What it does                                                                                                                                                                                    |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/oil-ui-status [update]` | Inspects the active Oil UI edition (`oil-ui` / `oil-ui-pro`), version update status, and `image-gen` availability; pass `update` for filesystem installs; bundled Lite requires a plugin update |
| `/oil-ui-explore <brief>` | Accepts optional reference attachments and queues a 3-direction exploration (`style-explorer.html`)                                                                                             |
| `/oil-ui-review [target]` | Accepts optional screenshot/file attachments and queues a two-track UI/UX review (visual hierarchy + task flow)                                                                                 |

---

## Oil UI Pro & Update Checks

`dsh-oil-ui` bundles the free `oil-ui` Skill out of the box. For production landing pages, dense product consoles, and multi-round visual polish, you can pair it with **[Oil UI Pro](https://ui.oiloil.org/en/pro/?utm_source=github&utm_medium=readme&utm_campaign=dsh-oil-ui)**.

### What Oil UI Pro Adds

| Capability                                                                                       |         `oil-ui` (Bundled Free)          |                            `Oil UI Pro`                             |
| ------------------------------------------------------------------------------------------------ | :--------------------------------------: | :-----------------------------------------------------------------: |
| 3-direction exploration + `style-explorer.html` comparison page                                  |                    ✓                     |                                  ✓                                  |
| Screenshot-driven multi-round visual refinement & typography/contrast linting                    |                    —                     |                                  ✓                                  |
| Multi-state captures (`states`), scripted interactions (`steps`) & motion frame strips           |                    —                     |                                  ✓                                  |
| Museum/public-domain media (`oil_ui_media`) & AI image generation (`oil_ui_image`) playbooks     |                    —                     |                                  ✓                                  |
| Independent visual and UX walkthroughs                                                           | Lightweight UX walkthrough for key flows | Autonomous risk probes, deeper observations, and same-path rechecks |
| Full domain playbooks (marketing sites, data consoles, mobile flows, redesigns, font subsetting) |                    —                     |                                  ✓                                  |

### Pro Discovery & Effective Load Diagnostics

Each status query rediscovers local `oil-ui-pro` installations. Explicit configuration and DSH project/user Skill roots (including `~/.dsh/skills` and `~/.agents/skills`) take precedence, followed by oil-cli's user installation targets: `~/.claude/skills`, `$CODEX_HOME/skills` (or `~/.codex/skills` when unset), `~/.cursor/skills`, and `~/.workbuddy/skills`. Only the `oil-ui-pro` child is checked; other directories are not recursively scanned, and these cross-host fallbacks do not affect image-gen discovery. Use `proSkillDir` or `OIL_UI_PRO_DIR` for custom locations. This list follows [oil-cli's installationRoots/targetRoot](https://github.com/oil-oil/oil-cli/blob/3a9f2b417d0f3dfe5a143dbd4c96017e7f7e8ded/src/skills.js#L139): default installation favors an existing Claude directory, while Codex and DSH normally share `.agents/skills`.

**Both Lite and Pro work unchanged; Pro has one publisher: Harness filesystem.** The plugin publishes bundled `oil-ui` only. It never registers `oil-ui-pro` in Host, preset, or Agent scope, reads private adapter rules, rewrites Pro, or creates Pro caches. Pro's host section in `references/tools.md` explains `oil_ui_shoot`, `oil_ui_media`, `oil_ui_image`, and `oil_ui_explorer`: map flags to matching tool fields and use host status for versions and image sources. These host notes ship with Pro `0.33.1`.

Status checks the definition selected in the calling Agent's scope against the original in its own resource directory, entry path, version, and model invocation permission. Filesystem Lite may differ from bundled Lite and still be ready. Correct original instructions report `skillReady=true`, `nativeSkillReady=true`, `visibleMatchesOriginal=true`, and `skillLoadState=ready`. Mismatches report `overridden`; missing or non-invocable definitions report `unavailable`. `nativeSkillReady` is a compatibility alias, not evidence of transformation. `/oil-ui-status` and `upgradeHint` report the same result; the old `proAdapterReady` field is removed.

Cross-host discovery and `proSkillDir` provide local diagnostics, not publication. If Pro exists only in a Claude directory, install it into a Harness-visible root such as `~/.agents/skills` or `~/.dsh/skills`. See the [single-publisher decision](docs/pro-single-publisher.md).

### Version Check & Self-Update

`oil_ui_skill_status` includes cached version update checks:

- **Cached version check & self-update**: `oil_ui_skill_status` normally checks `https://ui.oiloil.org/api/store/versions` at most once every 10 minutes, caching the result in `~/.local/state/oil/<name>-update.json`. Requests time out after 8 seconds and failures back off; an explicit update or a local version newer than the cache triggers an earlier check. When a newer version is available, it attaches `updateNotice`; passing `{"update": true}` (or running `/oil-ui-status update`) updates filesystem Lite/Pro through pinned oil-cli (10-minute default timeout, configurable in seconds via `OIL_UPDATE_TIMEOUT`). Bundled Lite only prompts for a plugin update; files inside the plugin installation are never updated in place.
- **Companion Skills included with Pro**: the versions API lists published companions (such as `oil-art-landing`) under `included` on the Pro entry. When one is missing next to a filesystem Pro install, `updateNotice` asks the model to get the user's consent first; with `{"update": true}` the same pinned oil-cli installs it into the Pro directory's parent and the user-level directories that link to the same Pro. `missingIncludedSkills` and `installedIncludedSkills` report what is still missing and what this call installed; a newly installed Skill becomes visible after a new session or a Skill reload.

---

## Installation

DSH `0.3.0-rc.4` requires plugin `0.4.22` or newer. For DSH `0.4.0-rc.1` and `0.4.0-rc.2`, install a Git snapshot containing the 0.4 compatibility update. These DSH versions require Node `^24.22.3 || >=26.13.1`. The plugin supports `>=0.2.1-rc.2 <0.3.0-0 || >=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-rc.1 <0.5.0-0`. CI exercises 0.2.1-rc.5, 0.2.2-rc.1, 0.3.0-rc.4, 0.4.0-rc.1 and 0.4.0-rc.2. Desktop uses its bundled runtime.

- **DSH Desktop (official desktop app)**: Install directly from **Settings → Plugins → Add Plugin** inside the app using `github:oil-oil/dsh-oil-ui` (or `git+https://atomgit.com/oil-oil/dsh-oil-ui.git` in China). Desktop uses its own `DSH_HOME`: macOS 0.12.1 stores it at `~/Library/Application Support/dsh-desktop/harness`, installing into `profiles/web` there rather than the terminal’s `~/.dsh/profiles/web`. Do not run `--profile desktop` in the terminal.
- **If an older plugin is skipped after upgrading DSH**, remove it from the affected profile and reinstall. Repeating a Git install can leave the old revision locked.
  - Desktop / Web UI: In **Settings → Plugins → Installed**, remove `dsh-oil-ui`, then click **Add Plugin** and enter `github:oil-oil/dsh-oil-ui` (or `git+https://atomgit.com/oil-oil/dsh-oil-ui.git`).
  - CLI (`dsh web`): Run `npm exec --yes --package=pnpm@10.16.1 -- dsh plugin --profile web remove dsh-oil-ui` first, then run the install command below.

### 1. One-line install into DeepSeek Harness

For the DeepSeek Harness Web UI with the `web` profile, run:

```bash
npm exec --yes --package=pnpm@10.16.1 -- dsh plugin --profile web add github:oil-oil/dsh-oil-ui
```

The AtomGit mirror is another source, but can lag behind GitHub. Verify the installed version; mirror main is not necessarily the latest Release:

```bash
npm exec --yes --package=pnpm@10.16.1 -- dsh plugin --profile web add git+https://atomgit.com/oil-oil/dsh-oil-ui.git
```

For headless CLI runs, replace `--profile web` with `--profile headless`. For reproducible installation, pin the full commit, for example `github:oil-oil/dsh-oil-ui#06d17c0e270183ab00935a4df741d7b3535e939b`. Replace it with the Release commit you actually need instead of relying on a moving branch name.

These commands temporarily provide pinned pnpm through npm; no preinstalled pnpm or global Corepack changes are required. A clean Corepack environment can select pnpm `12.18.0` with a missing entry point. For `Cannot find module .../pnpm/12.18.0/bin/pnpm.cjs`, retry with pinned pnpm; do not grant build permissions or edit DSH source based on its generic Git-install hint. This plugin has no install-time build script.

For a release snapshot, download its `.tgz` from [Releases](https://github.com/oil-oil/dsh-oil-ui/releases), then run `npm exec --yes --package=pnpm@10.16.1 -- dsh plugin --profile web add ./dsh-oil-ui-X.Y.Z.tgz`.

Because prebuilt `lib/index.js` and the bundled `oil-ui` Skill are committed directly to the repository, no build allowance is required. Restart the target profile, call `oil_ui_skill_status`, and load the returned Skill. Installer exit 0 or a running Host alone does not prove successful plugin activation. The `agents` injection error in `0.4.11` is fixed in `0.4.12`; users still on 0.4.11 should uninstall and reinstall the latest release.

<details>
<summary>Build and install from a local checkout</summary>

```bash
git clone https://github.com/oil-oil/dsh-oil-ui.git
cd dsh-oil-ui
npm exec --yes --package=pnpm@10.16.1 -- pnpm install --frozen-lockfile
npm exec --yes --package=pnpm@10.16.1 -- pnpm pack:plugin .work/dsh-oil-ui.tgz
npm exec --yes --package=pnpm@10.16.1 -- dsh plugin --profile web add ./.work/dsh-oil-ui.tgz
```

</details>

### Installation or activation failures

Check `node --version` and `dsh --version` in the same terminal, and record the target profile. Install and restart the same profile; Desktop has a separate data root. Keep the profile intact while investigating.

| Symptom / original error                                                 | Action                                                                                                                                                                                                                                                                    |
| ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm was not found`; `Cannot find module .../pnpm/12.18.0/bin/pnpm.cjs` | Repeat the command with `npm exec --yes --package=pnpm@10.16.1 -- dsh ...`. Use the same entry for removal and source packaging; global Corepack changes are unnecessary.                                                                                                 |
| `Unsupported engine` / `EBADENGINE`                                      | Check the host version. DSH 0.2.2-rc.1 requires Node >=24.9.0. For 0.3.0-rc.4 and 0.4.0-rc.1/rc.2 use Node 24.22.3 or newer 24.x.                                                                                                                                         |
| `ERR_PNPM_BROKEN_METADATA_JSON`                                          | If npm metadata requests go to atomgit.com, check `pnpm config get registry` and restore your npm registry. Use AtomGit only as the Git URL.                                                                                                                              |
| `skipping profile bundle` / `incompatible with dsh`                      | Check the named package and its installed version; another old plugin may be responsible. Upgrade to a compatible release rather than bypassing the check with `allow-version --accept-risk`.                                                                             |
| `missing peer @deepseek-ai/*`                                            | A profile install can warn about dependencies supplied by the Host. The warning alone does not prove a loading failure; verify no plugin loading errors, five tools, and actual Skill status after restarting. Do not blindly add another DSH/Cordis copy to the profile. |
| Already installed, but an old version still loads                        | Remove, then add the intended Release commit or official `.tgz` in the same profile. Repeating a Git add does not replace its old lock entry.                                                                                                                             |
| `cannot get property "agents" without inject`                            | A 0.4.11 defect fixed in 0.4.12. Uninstall and reinstall the latest release; restarting, granting builds, or switching models will not fix it.                                                                                                                            |
| `ENOENT` points to plugin Skill / references                             | Preserve the missing path and installed version, then reinstall the complete official `.tgz`. Do not copy resources into DSH or edit installed plugin files.                                                                                                              |
| Local `.tgz` gives `ERR_PNPM_ENAMETOOLONG`                               | Use a shorter, consistent physical path. On macOS avoid mixing `/var` and `/private/var`.                                                                                                                                                                                 |
| Download timeout, HTTP 504, Git connection failure                       | Keep the first network error and retry; try GitHub / AtomGit or an official `.tgz`. Mirrors can lag; build permissions do not fix network errors.                                                                                                                         |

After restarting, ask the Agent to call `oil_ui_skill_status`; expect `skillReady=true`, then load `activeSkillName` with native `skill`. Five registered tools do not excuse a plugin loading error. Report OS, Node/DSH/plugin versions, profile, exact installation command, and the first error. Redact keys, tokens, authenticated URLs, and personal paths before sharing logs.

Maintainers can run a real installation self-check from the checkout (downloads DSH/pnpm into isolated HOME/profile; no model or paid services):

```bash
# Node >=24.9.0: latest tested DSH
npm run smoke:install
# Node >=22.19.0: older DSH
npm run smoke:install -- --dsh-version 0.2.1-rc.5
```

CI runs the same entry on Windows and Linux with both web and headless. Pending CI combinations remain unverified; see the [follow-up verification record](docs/real-install-followup.md).

### 2. Optional configuration & runtime dependencies

The plugin works out of the box and automatically discovers local `oil-ui-pro` and `image-gen` installations. To override paths or ports, add an entry override to `~/.dsh/cordis.patch.yml` (global) or `~/.dsh/profiles/web/cordis.patch.yml` (per-profile), matching [`src/config.ts`](src/config.ts):

```yaml
- id: dsh-oil-ui
  name: dsh-oil-ui
  config:
    # Prefer local Pro for discovery/workbench resources (default: true); does not disable filesystem publication
    bundledSkill: true # false keeps tools but leaves Skill publication to filesystem
    preferPro: true
    # Optional: Pro reference source (default: DSH roots, then verified oil-cli installation paths)
    # proSkillDir: /Users/you/.agents/skills/oil-ui-pro
    # Optional: custom path to image_gen.py (auto-discovered in ~/.dsh/skills/image-gen and ~/.agents/skills/image-gen)
    # imageGenScript: /Users/you/.agents/skills/image-gen/scripts/image_gen.py
    # Optional: override workspace root and local preview server port (0 = random available port)
    # workspaceRoot: /path/to/workspace
    # previewPort: 0
```

- **Browser captures (`oil_ui_shoot`)**: Uses locally installed Chrome / Chromium (or Playwright Chromium). Motion frame strips (`record` / `motion`) require `ffmpeg`.
- **AI image generation (`oil_ui_image`)**: Uses local `image-gen` by default and falls back to oiloil (reading `OIL_TOKEN` or `~/.config/oil/config.json`) when unavailable. When `preferences.json` in the same config directory sets `image_tool: "oiloil"` and a login token is present, oiloil is tried first and falls back to local `image-gen` on 401/402 or unsupported local parameters. Set `OIL_API` to override the API root; the default is `https://api.oiloil.org`.

---

## Syncing from Upstream `oil-ui`

When upstream `oil-ui` updates its `SKILL.md`, reference manuals, or scripts:

```bash
OIL_UI_SOURCE_DIR=../oil-ui pnpm sync:skill
pnpm check
pnpm pack:plugin .work/dsh-oil-ui.tgz
```

See [development](docs/development.md), [versioning](docs/versioning.md), and [release](docs/releasing.md) for the maintenance workflow.

More from Oil Oil: [Oil Studio](https://studio.oiloil.org/en/?utm_source=github&utm_medium=readme&utm_campaign=dsh-oil-ui) (native Mac auto-zoom screen recorder) · [Oil Book](https://book.oiloil.org/?utm_source=github&utm_medium=readme&utm_campaign=dsh-oil-ui) (AI engineering & design guides)

---

## License

Released under the [MIT License](LICENSE).
