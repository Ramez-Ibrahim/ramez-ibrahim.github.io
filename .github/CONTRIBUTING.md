# Contributing to Code Cave

Bug reports, accessibility improvements and fixes for broken links are welcome. For larger changes to the design or personal content, open an issue to discuss the idea first.

## Test a change

1. Fork the repository and create a branch for one change.
2. From the repository root, run `python3 -m http.server 8765 --bind 127.0.0.1` and visit [the preview](http://127.0.0.1:8765/).
3. Run `python3 scripts/check.py`. Check any edited JavaScript with `node --check path/to/file.js`.
4. Test the affected pages on a narrow screen and a desktop in both themes. Check keyboard focus for interactive changes.
5. Open a pull request against `main`. Describe the change and include screenshots for visual updates.

Use two spaces for indentation. Keep shared styles in `styles.css` and shared behavior in `scripts.js`. Leave generated GitHub activity snapshots and creator images out of unrelated changes.

Contribute only code you have permission to share under the [MIT License](../LICENSE). See the [content exclusions](../README.md#license) before reusing any assets.
