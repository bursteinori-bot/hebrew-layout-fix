# Changelog

## Unreleased

## 0.3.0 - 2026-12-09

### Added

- Add the `--clip` flag to fix macOS clipboard text in place (#28).
- Make the web app installable and available offline (#32).
- Open the app with text shared from other apps (#34).
- Remember the selected web fixing mode (#36).
- Add `--json` output for CLI input, output, direction, and change status (#42).

### Fixed

- Preserve common abbreviations and keep `detect()` aligned with `fix()` (#38).
- Keep short English words like `dev` and `nth` unchanged without missing valid short Hebrew conversions (#40).

### Changed

- Add installed-package CLI smoke coverage and main-branch regression comparison tooling (#30, #44).

## 0.2.0 - 2026-12-08

### Added

- Show the keyboard-fix direction on the web page (#24).
- Add safe common Hebrew words (#20).
- Add the Hebrew word suggestion experiment (#18).
- Test README examples (#8).
- Add the `--check` CLI flag (#6).
- Add word-by-word fixing, mirrored brackets, and web page improvements (#4).

### Fixed

- Keep real English words intact (#22).
- Preserve URLs and email addresses when fixing text (#14).

### Changed

- Document lessons from repository instructions (#16).
- Document the CLI help option (#12).
- Add the README check skill (#10).

## 0.1.0

First release.
