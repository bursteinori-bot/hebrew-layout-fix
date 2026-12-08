---
name: readme-check
description: Checks README coverage of the CLI and exported API, and runs the README example tests before a release.
---
# README check

Run these steps in order:

1. Read `README.md` and `bin/cli.js`, and run `node bin/cli.js --help`. Compare every CLI flag in the source and help output with the README. Report any undocumented flags.
2. Read `src/index.js` and verify that every exported function is mentioned in the README. Report any missing functions.
3. Run `node --test test/readme.test.js`. Report a missing test file or any failing README examples.
4. Report in Hebrew what was checked, what passed, and any documentation gaps or test failures that need Ori's attention.
