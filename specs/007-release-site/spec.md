# Spec 007: Release v1.5.0 and landing page

**Branch:** `007-release-site` · **Owner decisions (2026-12-10):** version and
approach left to Claude; device checks accepted ("testler tamam diyelim");
landing page with Astro on GitHub Pages without spending Actions; signing key
created locally and kept under `~/.config/` like LibreWake.

## Requirements

- **FR-001** Version `1.5.0` (`versionCode 10500`), derived from `package.json`.
- **FR-002** Release APK is signed with a key that lives only on the owner's
  machine (`~/.config/kalkkil/`). Never in the repo, never in GitHub secrets.
- **FR-003** `tools/release.sh` builds, verifies the signature is not the
  debug key, verifies the APK has no `INTERNET`, and with `--publish` tags and
  creates the GitHub Release with the APK and its SHA-256, notes from CHANGELOG.
- **FR-004** The Actions release workflow is removed; Actions run only PR checks.
- **FR-005** A one-page landing site (Astro, `site/`) in the app's design
  language: what it is, the three promises, features with screenshots, the
  privacy proof, what comes next (v2: prayer tracking, notification sounds such
  as bird song), download link. Light and dark, phone width without horizontal
  scroll. No external fonts, scripts, cookies or analytics.
- **FR-006** The site is built locally and pushed to the `gh-pages` branch
  (`site/deploy.sh`); Pages serves from that branch.
- **FR-007** README links the download and the site; CHANGELOG has `[1.5.0]`.

## Out of scope

F-Droid metadata, custom domain, English page.
