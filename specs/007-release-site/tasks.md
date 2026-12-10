# Tasks: Release v1.5.0 and landing page

- [X] T001 Local keystore `~/.config/kalkkil/kalkkil-release.jks` + `signing.properties` (FR-002)
- [X] T002 `tools/release.sh`; remove `.github/workflows/release.yml`; rewrite `docs/RELEASE.md` (FR-003, FR-004)
- [X] T003 `site/` Astro page, fonts and screenshots local; eslint/jest ignore `site/` (FR-005)
- [X] T004 `site/deploy.sh` to `gh-pages` (FR-006)
- [X] T005 Version 1.5.0; CHANGELOG `[1.5.0]`; README; ROADMAP (FR-001, FR-007)
- [ ] T006 PR → owner's go → merge
- [ ] T007 On main: `sh tools/release.sh --publish`; `cd site && npm run deploy`; Pages source = `gh-pages`
