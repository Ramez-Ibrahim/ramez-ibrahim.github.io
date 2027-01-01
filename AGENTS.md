# Repository Guidelines

Static personal portfolio site (HTML + CSS + vanilla JS). No build step or package manager. Deploys to GitHub Pages from `main` — pushes to main go live.

## Project Structure

- `index.*`, `projects.*`, `certifications.*`, `aboutme.*`: one feature per top-level page set.
- `styles.css` (shared styling) and `scripts.js` (shared behavior) are loaded by every page.
- `images/` and `logos/` hold local assets. Certificate previews use a native dialog in `certifications.js` and `certifications.css`.
- `activity.js` shares contribution logic between Home and About. Both pages use `hobbies.css`.
- See `README.md` for the workflow schedule, generated files and local preview options.

Keep new page-specific code next to its page; put reusable behavior in `scripts.js` and reusable visual rules in `styles.css`.

## Commands

- No package manager or build. Serve locally with `python -m http.server 8000`, or just open `index.html`.
- Use a local server when validating asset paths, navigation links, or GitHub Pages behavior.

## Key conventions & gotchas

- Theme: `scripts.js` toggles `html.dark`, persisted in `localStorage["mode"]`. Put dark-mode CSS under `.dark`.
- Keep the color-scheme declaration and early theme initialization in the four main pages in sync. The offline page is standalone.
- Shared navigation, the compact header and theme controls live in `scripts.js`. Page scripts run before it. Load `activity.js` before `index.js` and `aboutme.js`.
- Keep the certificate gallery's `data-lightbox` attributes. The native preview dialog uses these selectors.

## Coding Style

Use 2-space indentation. Prefer semantic HTML, descriptive class names, and page-scoped CSS where styles are not shared. Prefer vanilla JS. Name new page files consistently, e.g. `contact.html`, `contact.css`, `contact.js`.

## Testing

Run `python3 scripts/check.py` before publishing. Validate manually in a modern browser: desktop and mobile widths, dark and light modes, hamburger navigation, scroll animations, certificate dialog behavior, and links between pages. Verify new images load from `images/` or `logos/` with correct relative paths.

## Commits & PRs

Keep commits short and focused on one change (repo style: `header`, `responsive`, `certifications`, `fix: ...`). For PRs, include a brief description, list the pages affected, mention manual browser checks performed, and attach screenshots for visible layout or styling changes.
