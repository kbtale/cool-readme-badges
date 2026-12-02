# Cool Readme Badges

Automated, zero-hosting SVG developer achievement badges for your GitHub profile README. Powered by a shared TypeScript engine that runs as a GitHub Action, a zero-config local CLI, and an interactive Web Badge Studio.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/preview-sticker-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="./assets/preview-sticker-light.svg" />
    <img alt="Cool Readme Badges preview" src="./assets/preview-sticker-dark.svg" />
  </picture>
</p>

<p align="center">
  <a href="https://kbtale.github.io/cool-readme-badges/"><strong>Open Interactive Web Badge Studio</strong></a>
  &nbsp;|&nbsp;
  <a href="#quickstart-github-action">GitHub Action Quickstart</a>
  &nbsp;|&nbsp;
  <a href="#theme-gallery">8 Themes</a>
  &nbsp;|&nbsp;
  <a href="#local-cli">Local CLI</a>
  &nbsp;|&nbsp;
  <a href="#badge-catalog-and-tiers">20 Tiered Badges</a>
</p>

## Why Cool Readme Badges?

- **Zero external servers:** Runs directly inside GitHub Actions on a schedule and commits static, self-contained SVG files to your profile repository.
- **Real personal stat receipts:** Every unlocked badge displays your actual metric (such as `40% after midnight`, `1.1k merged PRs`, `370d streak`, or `15 languages`) across Bronze, Silver, Gold, and Obsidian tiers.
- **8 GitHub-Camo-safe themes:** Handcrafted square SVG themes (`basic`, `minimal`, `retro-pixel`, `high-contrast`, `clay`, `characters`, `blueprint`, `sticker`) supporting `dark`, `light`, and `auto` (`prefers-color-scheme`) color modes.
- **Interactive Web Badge Studio:** Preview any GitHub profile or demo preset live in your browser, test custom hex palettes with WCAG contrast checks, curate badges, download SVGs, and copy your ready-to-paste workflow YAML at [kbtale.github.io/cool-readme-badges](https://kbtale.github.io/cool-readme-badges/).

## Quickstart (GitHub Action)

Create `.github/workflows/badges.yml` in your GitHub profile repository (`<username>/<username>`):

```yaml
name: Update README Badges

on:
  schedule:
    - cron: '0 0 * * *'
  workflow_dispatch:

permissions:
  contents: write

jobs:
  update-badges:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: kbtale/cool-readme-badges@v1
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          theme: 'sticker'
          color_mode: 'auto'
          sort_by: 'tier'
```

Then embed the generated SVG in your `README.md`:

```markdown
![GitHub Achievement Badges](./badges.svg)
```

### Automatic README Marker Injection

Set `readme_path: 'README.md'` in your workflow and place these two comment markers anywhere in your `README.md`. The Action updates only the content between the markers:

```markdown
<!-- COOL-BADGES:START -->
<!-- COOL-BADGES:END -->
```

## Theme Gallery

### Basic (`theme: 'basic'`)

Refined GitHub-native medal cards with tier-accented top highlights and icon medallions.

![Basic theme dark preview](./assets/preview-basic-dark.svg)

### Minimal (`theme: 'minimal'`)

Editorial Swiss flat tiles with crisp architectural borders and understated tier labels.

![Minimal theme dark preview](./assets/preview-minimal-dark.svg)

### Retro Pixel (`theme: 'retro-pixel'`)

8-bit achievement plaques with stepped pixel frames and custom 8x8 pixel-art sprites for all 20 badges.

![Retro Pixel theme dark preview](./assets/preview-retro-pixel-dark.svg)

### High Contrast (`theme: 'high-contrast'`)

WCAG AAA (`>= 7:1` contrast) accessibility-first square badge tiles with bold borders.

![High Contrast theme dark preview](./assets/preview-high-contrast-dark.svg)

### Clay (`theme: 'clay'`)

Soft tactile 3D claymorphism square tiles with raised highlights and plush rounded geometry.

![Clay theme dark preview](./assets/preview-clay-dark.svg)

### Characters (`theme: 'characters'`)

Custom illustrated mascot characters for all 20 achievements.

![Characters theme dark preview](./assets/preview-characters-dark.svg)

### Blueprint (`theme: 'blueprint'`)

Technical CAD drafting grid with corner registration marks and monospace labels.

![Blueprint theme dark preview](./assets/preview-blueprint-dark.svg)

### Sticker (`theme: 'sticker'`)

Die-cut vinyl laptop sticker look with thick crisp outlines and bold offset shadows.

![Sticker theme dark preview](./assets/preview-sticker-dark.svg)

## Local CLI

Generate SVGs locally in seconds with zero setup using built-in demo profiles (`indie`, `maintainer`, `polyglot`, `all`) or a live GitHub token:

```bash
npx cool-readme-badges --demo all --theme retro-pixel --mode dark --out badges.svg
```

Generate badges for a live GitHub profile:

```bash
GITHUB_TOKEN=ghp_your_token npx cool-readme-badges --user octocat --theme minimal --mode auto --sort tier --out badges.svg
```

Common flags:
- `--demo <indie|maintainer|polyglot|all>`: Use a built-in deterministic demo profile.
- `--user <username>` and `--token <pat>`: Fetch live GitHub GraphQL data.
- `--theme <basic|minimal|retro-pixel|high-contrast|clay|characters|blueprint|sticker>`: Visual theme.
- `--mode <dark|light|auto>`: Color mode.
- `--columns <n>`: Number of grid columns (default: `4`).
- `--show-locked`: Include locked badges with progress bars.
- `--output-mode <grid|individual>`: Single grid SVG or one SVG per badge.
- `--include <ids>`, `--exclude <ids>`, `--max <n>`, `--sort <default|tier|category>`: Curate and order badges.
- `--out <path>`: Output file path (grid) or directory (individual).

## Action Inputs & Outputs

### Inputs

| Input | Default | Description |
| --- | --- | --- |
| `github_token` | *(required)* | GitHub token used to query profile data (`secrets.GITHUB_TOKEN`). |
| `username` | `github.repository_owner` | GitHub username to evaluate. |
| `output_path` | `badges.svg` | Output SVG file path (`grid` mode) or folder (`individual` mode). |
| `output_mode` | `grid` | `grid` (single SVG) or `individual` (one SVG file per badge). |
| `theme` | `sticker` | Visual theme: `sticker`, `basic`, `minimal`, `retro-pixel`, `high-contrast`, `clay`, `characters`, or `blueprint`. |
| `color_mode` | `dark` | Color mode: `dark`, `light`, or `auto` (`prefers-color-scheme`). |
| `columns` | `4` | Grid column count. |
| `include_badges` | *(all)* | Optional comma-separated list of badge IDs to include. |
| `exclude_badges` | *(none)* | Optional comma-separated list of badge IDs to exclude. |
| `max_badges` | *(unlimited)* | Optional maximum number of badges to render. |
| `sort_by` | `default` | Sort order: `default`, `tier`, or `category`. |
| `show_locked` | `false` | Render locked badges with progress bars (`true` or `false`). |
| `theme_config` | *(none)* | Optional JSON string of hex overrides (`bgColor`, `textColor`, `accentColor`, `borderColor`, `mutedColor`). |
| `readme_path` | *(none)* | Optional README path for automatic marker injection. |
| `commit_changes` | `true` | Commit and push generated files back to the repository. |
| `commit_message` | `chore(badges): update badges` | Commit message used when pushing updates. |

### Outputs

| Output | Description |
| --- | --- |
| `svg_path` | Absolute path to the generated SVG file or output directory. |
| `badge_count` | Total number of badges rendered. |

### Custom Hex Colors (`theme_config`)

All hex values are strictly validated before rendering:

```yaml
theme_config: '{"bgColor": "#0d1117", "textColor": "#f0f6fc", "accentColor": "#2dd4bf"}'
```

## Badge Catalog and Tiers

Every badge progresses through **Bronze**, **Silver**, **Gold**, and **Obsidian** tiers.

### Temporal

| Badge ID | Title | Metric | Bronze | Silver | Gold | Obsidian |
| --- | --- | --- | --- | --- | --- | --- |
| `nightOwl` | Night Owl | Commits between 00:00 and 05:00 local time | 20% | 35% | 50% | 70% |
| `earlyBird` | Early Bird | Commits between 05:00 and 08:00 local time | 20% | 35% | 50% | 70% |
| `weekendWarrior` | Weekend Warrior | Weekend commits in local timezone | >50% | 65% | 80% | 90% |
| `marathoner` | Marathoner | Longest consecutive contribution streak | 30d | 60d | 120d | 365d |
| `sprinter` | Sprinter | Peak contributions in a single day | 50 | 100 | 200 | 400 |

### Language

| Badge ID | Title | Metric | Bronze | Silver | Gold | Obsidian |
| --- | --- | --- | --- | --- | --- | --- |
| `polyglot` | Polyglot | Languages representing >= 1% of code | 5 | 7 | 10 | 15 |
| `omniglot` | Omniglot | Languages representing >= 1% of code | 10 | 12 | 16 | 20 |
| `wordsmith` | Wordsmith | Share of code written in Markdown | >25% | 40% | 60% | 80% |
| `codeDiet` | Code Diet | Stars on a non-Markdown repo under 50 KB | >128 | 300 | 1,000 | 5,000 |

### Collaboration

| Badge ID | Title | Metric | Bronze | Silver | Gold | Obsidian |
| --- | --- | --- | --- | --- | --- | --- |
| `mergeMaster` | Merge Master | Total merged pull requests | 50 | 150 | 400 | 1,000 |
| `hawkEye` | Hawk Eye | Total pull request reviews | 50 | 150 | 400 | 1,000 |
| `bugHunter` | Bug Hunter | Total closed issues | 50 | 150 | 400 | 1,000 |
| `necromancer` | Necromancer | Age of oldest resolved recent issue | 365d | 730d | 1,095d | 1,825d |
| `teamPlayer` | Team Player | Largest team size on a contributed repo | 10 | 25 | 50 | 100 |
| `explorer` | Explorer | Unique external repositories contributed to | 10 | 20 | 35 | 50 |

### Milestones

| Badge ID | Title | Metric | Bronze | Silver | Gold | Obsidian |
| --- | --- | --- | --- | --- | --- | --- |
| `starMagnet` | Star Magnet | Total stars across owned repositories | >100 | 500 | 2,000 | 10,000 |
| `trendSetter` | Trend Setter | Highest star velocity on a 128+ star repo | 128/mo | 300/mo | 750/mo | 2,000/mo |
| `socialButterfly` | Social Butterfly | Minimum of followers and following | 50 | 150 | 500 | 1,000 |
| `soloArtist` | Solo Artist | Commits across solo repositories | 500 | 1,500 | 4,000 | 10,000 |
| `archivist` | Archivist | Maintained archived repositories | 5 | 10 | 20 | 40 |

## License

[GPL-3.0-or-later](./LICENSE)
