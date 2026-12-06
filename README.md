# Cool Readme Badges

Automated SVG developer achievement badges for your GitHub profile README. Powered by a shared TypeScript engine that runs as a 2-click GitHub App, a self-hosted GitHub Action, a zero-config local CLI, and an interactive Web Badge Studio.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/preview-clay-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="./assets/preview-clay-light.svg" />
    <img alt="Cool Readme Badges preview" src="./assets/preview-clay-dark.svg" />
  </picture>
</p>

<p align="center">
  <a href="https://badges.carlosblog.com/"><strong>Open Web Badge Studio</strong></a>
  &nbsp;|&nbsp;
  <a href="#quickstart">Quickstart</a>
  &nbsp;|&nbsp;
  <a href="#theme-gallery">8 Themes</a>
  &nbsp;|&nbsp;
  <a href="#local-cli">Local CLI</a>
  &nbsp;|&nbsp;
  <a href="#badge-glossary">Badge Glossary (30 Badges)</a>
</p>

## Why Cool Readme Badges?

- **GitHub App or self-hosted Action:** Install directly from [badges.carlosblog.com](https://badges.carlosblog.com/) with zero YAML files, or run it yourself via GitHub Actions. Either way, static self-contained SVG files are committed directly to your profile repository.
- **30 tiered developer achievements with live metrics:** Every badge unlocks at clean Base and levels up through Bronze, Silver, Gold, and volcanic Obsidian card materials with personal stat captions beneath each badge.
- **8 GitHub-Camo-safe themes:** Handcrafted pure SVG themes (`clay`, `sticker`, `characters`, `retro-pixel`, `blueprint`, `basic`, `minimal`, `high-contrast`) supporting `dark`, `light`, and `auto` (`prefers-color-scheme`) color modes.
- **Interactive Web Badge Studio:** Preview any GitHub profile live in your browser (18 badges in instant preview, all 30 with full 365-day accuracy via the GitHub App), test custom hex palettes with WCAG contrast checks, curate badges, download SVGs, and manage your README badges at [badges.carlosblog.com](https://badges.carlosblog.com/).

## Quickstart

### Option 1: GitHub App (Recommended)

1. Open [badges.carlosblog.com](https://badges.carlosblog.com/), pick one of the 8 themes, and choose your README position (**Top**, **After heading**, or **Bottom**).
2. Click **Add to my GitHub Repo** -> **Install GitHub App** and authorize your `<username>/<username>` profile repository.

Everything runs automatically with zero workflow YAML files:
- Generates `badges.svg` and injects it into `README.md` wrapped in invisible `<!-- COOL-BADGES:START -->` / `<!-- COOL-BADGES:END -->` markers.
- Refreshes your badges automatically every day.
- Return to [badges.carlosblog.com](https://badges.carlosblog.com/) anytime to switch themes, change placement, or cleanly remove badges in 1 click.

### Option 2: GitHub Action (Self-Hosted Workflow)

Add one file `.github/workflows/badges.yml` to your GitHub profile repository (`<username>/<username>`):

```yaml
name: Update README Badges

on:
  push:
    paths:
      - '.github/workflows/badges.yml'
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
          theme: 'clay'
          color_mode: 'auto'
          readme_path: 'README.md'
```

Everything else is automatic:
- Committing `badges.yml` triggers the workflow immediately (no manual Actions run required).
- With `readme_path: 'README.md'`, the Action automatically generates `badges.svg`, appends the badge block wrapped in `<!-- COOL-BADGES:START -->` / `<!-- COOL-BADGES:END -->` if not yet present, and refreshes it daily at midnight UTC.
- To control exact placement in your `README.md`, move the `<!-- COOL-BADGES:START -->` and `<!-- COOL-BADGES:END -->` comments anywhere in the file.

## Badge Glossary

All 30 achievements evaluated from your GitHub profile, unlocking at Base and leveling up through Bronze, Silver, Gold, and Obsidian material finishes. Installing the GitHub App or GitHub Action automatically tracks all 30 badges with full 365-day accuracy; in unauthenticated Web Studio preview, 18 badges work in instant preview, 9 use recent public activity, and 3 (`necromancer`, `teamPlayer`, `soloArtist`) require the GitHub App.

### Temporal

| Badge | Name | ID | How to Unlock | Quick Preview |
| :---: | --- | --- | --- | --- |
| <img src="./assets/badges/nightOwl.svg" width="76" alt="Night Owl" /> | **Night Owl** | `nightOwl` | 20%+ of commits between 00:00 and 05:00 in your local timezone | Full with App |
| <img src="./assets/badges/earlyBird.svg" width="76" alt="Early Bird" /> | **Early Bird** | `earlyBird` | 20%+ of commits between 05:00 and 08:00 in your local timezone | Full with App |
| <img src="./assets/badges/weekendWarrior.svg" width="76" alt="Weekend Warrior" /> | **Weekend Warrior** | `weekendWarrior` | Over 50% of commits made on Saturdays and Sundays in your local timezone | Full with App |
| <img src="./assets/badges/marathoner.svg" width="76" alt="Marathoner" /> | **Marathoner** | `marathoner` | Longest consecutive daily contribution streak of 30+ days | Full with App |
| <img src="./assets/badges/sprinter.svg" width="76" alt="Sprinter" /> | **Sprinter** | `sprinter` | 50+ contributions recorded in a single day | Full with App |

### Language

| Badge | Name | ID | How to Unlock | Quick Preview |
| :---: | --- | --- | --- | --- |
| <img src="./assets/badges/polyglot.svg" width="76" alt="Polyglot" /> | **Polyglot** | `polyglot` | 5+ programming languages each representing at least 1% of your codebase | Full with App |
| <img src="./assets/badges/omniglot.svg" width="76" alt="Omniglot" /> | **Omniglot** | `omniglot` | 10+ programming languages each representing at least 1% of your codebase | Full with App |
| <img src="./assets/badges/wordsmith.svg" width="76" alt="Wordsmith" /> | **Wordsmith** | `wordsmith` | Over 25% of your total written code is Markdown | Full with App |
| <img src="./assets/badges/codeDiet.svg" width="76" alt="Code Diet" /> | **Code Diet** | `codeDiet` | Own a non-Markdown repository with >128 stars and under 50 KB disk usage | Instant preview |
| <img src="./assets/badges/stackSpecialist.svg" width="76" alt="Specialist" /> | **Specialist** | `stackSpecialist` | Own 15+ original repositories built with your top primary language | Instant preview |

### Collaboration

| Badge | Name | ID | How to Unlock | Quick Preview |
| :---: | --- | --- | --- | --- |
| <img src="./assets/badges/mergeMaster.svg" width="76" alt="Merge Master" /> | **Merge Master** | `mergeMaster` | 50+ merged pull requests | Instant preview |
| <img src="./assets/badges/hawkEye.svg" width="76" alt="Hawk Eye" /> | **Hawk Eye** | `hawkEye` | 50+ pull request reviews | Instant preview |
| <img src="./assets/badges/bugHunter.svg" width="76" alt="Bug Hunter" /> | **Bug Hunter** | `bugHunter` | 50+ closed issues | Instant preview |
| <img src="./assets/badges/necromancer.svg" width="76" alt="Necromancer" /> | **Necromancer** | `necromancer` | Resolved an issue that had been open for 365+ days | GitHub App required |
| <img src="./assets/badges/teamPlayer.svg" width="76" alt="Team Player" /> | **Team Player** | `teamPlayer` | Contributed to a repository with 10+ active members | GitHub App required |
| <img src="./assets/badges/explorer.svg" width="76" alt="Explorer" /> | **Explorer** | `explorer` | Contributed to 10+ unique external repositories | Full with App |
| <img src="./assets/badges/stargazer.svg" width="76" alt="Stargazer" /> | **Stargazer** | `stargazer` | Starred 100+ repositories across GitHub | Instant preview |

### Milestones

| Badge | Name | ID | How to Unlock | Quick Preview |
| :---: | --- | --- | --- | --- |
| <img src="./assets/badges/starMagnet.svg" width="76" alt="Star Magnet" /> | **Star Magnet** | `starMagnet` | Over 100 total stars across your owned repositories | Instant preview |
| <img src="./assets/badges/trendSetter.svg" width="76" alt="Trend Setter" /> | **Trend Setter** | `trendSetter` | Own a repository with 128+ stars growing at 128+ stars/month | Instant preview |
| <img src="./assets/badges/socialButterfly.svg" width="76" alt="Social Butterfly" /> | **Social Butterfly** | `socialButterfly` | 50+ followers and 50+ following | Instant preview |
| <img src="./assets/badges/soloArtist.svg" width="76" alt="Solo Artist" /> | **Solo Artist** | `soloArtist` | 500+ commits across solo repositories | GitHub App required |
| <img src="./assets/badges/archivist.svg" width="76" alt="Archivist" /> | **Archivist** | `archivist` | Maintain 5+ archived repositories | Instant preview |
| <img src="./assets/badges/githubVeteran.svg" width="76" alt="GitHub Veteran" /> | **GitHub Veteran** | `githubVeteran` | Active GitHub account for 5+ years | Instant preview |
| <img src="./assets/badges/prolificBuilder.svg" width="76" alt="Prolific Builder" /> | **Prolific Builder** | `prolificBuilder` | Published 25+ original public repositories | Instant preview |
| <img src="./assets/badges/forkMagnet.svg" width="76" alt="Fork Magnet" /> | **Fork Magnet** | `forkMagnet` | 25+ total forks across your owned original repositories | Instant preview |

### Craft

| Badge | Name | ID | How to Unlock | Quick Preview |
| :---: | --- | --- | --- | --- |
| <img src="./assets/badges/liveShipper.svg" width="76" alt="Live Shipper" /> | **Live Shipper** | `liveShipper` | Own 5+ active original repositories with a live homepage URL | Instant preview |
| <img src="./assets/badges/openSourceCitizen.svg" width="76" alt="OS Citizen" /> | **OS Citizen** | `openSourceCitizen` | Own 5+ licensed original repositories with 5+ stars each | Instant preview |
| <img src="./assets/badges/longTermMaintainer.svg" width="76" alt="Maintainer" /> | **Maintainer** | `longTermMaintainer` | Maintained a 5+ star repository with pushes spanning 2+ years | Instant preview |
| <img src="./assets/badges/activeFleet.svg" width="76" alt="Active Fleet" /> | **Active Fleet** | `activeFleet` | Pushed to 6+ active original repositories within the last 60 days | Instant preview |
| <img src="./assets/badges/topicTagger.svg" width="76" alt="Topic Tagger" /> | **Topic Tagger** | `topicTagger` | Tagged 5+ owned repositories with 15+ unique GitHub topics | Instant preview |

## Theme Gallery

### Clay (`theme: 'clay'`, default)

Soft sculpted 3D claymorphism square tiles with raised highlights, cast shadows, and custom 3D vector figurines.

![Clay theme dark preview](./assets/preview-clay-dark.svg)

### Sticker (`theme: 'sticker'`)

Die-cut vinyl laptop sticker look with thick crisp outlines and bold offset shadows.

![Sticker theme dark preview](./assets/preview-sticker-dark.svg)

### Basic (`theme: 'basic'`)

Refined GitHub-native square tiles with colored vector icons.

![Basic theme dark preview](./assets/preview-basic-dark.svg)

### Minimal (`theme: 'minimal'`)

Editorial Swiss flat tiles with crisp architectural borders.

![Minimal theme dark preview](./assets/preview-minimal-dark.svg)

### Retro Pixel (`theme: 'retro-pixel'`)

16-bit achievement plaques with stepped pixel frames and custom 17x17 pixel-art sprites for all 30 badges.

![Retro Pixel theme dark preview](./assets/preview-retro-pixel-dark.svg)

### High Contrast (`theme: 'high-contrast'`)

WCAG AAA (`>= 7:1` contrast) accessibility-first square badge tiles with bold borders.

![High Contrast theme dark preview](./assets/preview-high-contrast-dark.svg)

### Characters (`theme: 'characters'`)

Custom illustrated mascot characters for all 30 achievements.

![Characters theme dark preview](./assets/preview-characters-dark.svg)

### Blueprint (`theme: 'blueprint'`)

Technical CAD drafting grid with corner registration marks and monospace labels.

![Blueprint theme dark preview](./assets/preview-blueprint-dark.svg)

## Local CLI

Generate SVGs locally in seconds with zero setup using built-in demo profiles (`indie`, `maintainer`, `polyglot`, `all`) or a live GitHub token:

```bash
npx cool-readme-badges --demo all --theme clay --mode dark --out badges.svg
```

Generate badges for a live GitHub profile:

```bash
GITHUB_TOKEN=ghp_your_token npx cool-readme-badges --user octocat --theme clay --mode auto --out badges.svg
```

Common flags:
- `--demo <indie|maintainer|polyglot|all>`: Use a built-in deterministic demo profile.
- `--user <username>` and `--token <pat>`: Fetch live GitHub GraphQL data.
- `--theme <clay|sticker|basic|minimal|retro-pixel|high-contrast|characters|blueprint>`: Visual theme (default: `clay`).
- `--mode <dark|light|auto>`: Color mode.
- `--columns <n>`: Number of grid columns (default: `4`).
- `--show-locked`: Include muted locked badges.
- `--hide-stats`: Hide key metric captions below each badge card.
- `--hide-tiers`: Disable Bronze, Silver, Gold, and Obsidian card material textures (render all badges in clean Base finish).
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
| `theme` | `clay` | Visual theme: `clay`, `sticker`, `basic`, `minimal`, `retro-pixel`, `high-contrast`, `characters`, or `blueprint`. |
| `color_mode` | `dark` | Color mode: `dark`, `light`, or `auto` (`prefers-color-scheme`). |
| `columns` | `4` | Grid column count. |
| `include_badges` | *(all)* | Optional comma-separated list of badge IDs to include. |
| `exclude_badges` | *(none)* | Optional comma-separated list of badge IDs to exclude. |
| `max_badges` | *(unlimited)* | Optional maximum number of badges to render. |
| `sort_by` | `default` | Sort order: `default`, `tier`, or `category`. |
| `show_locked` | `false` | Render locked badges with progress indicators (`true` or `false`). |
| `show_stats` | `true` | Render live key metric captions beneath each badge card (`true` or `false`). |
| `show_tiers` | `true` | Apply Bronze, Silver, Gold, and Obsidian card material textures above Base tier (`true` or `false`). |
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

## License

[GPL-3.0-or-later](./LICENSE)
