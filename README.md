# Code Cave

[Ramez Ibrahim’s portfolio](https://ramez-ibrahim.github.io/) · [Projects](https://ramez-ibrahim.github.io/projects.html) · [Certifications](https://ramez-ibrahim.github.io/certifications.html) · [About me](https://ramez-ibrahim.github.io/aboutme.html)

A personal portfolio built with HTML, CSS, and vanilla JavaScript. It brings together my software projects, GitHub activity, certificates, and interests. GitHub Pages serves the site directly from `main`.

[Latest release](https://github.com/Ramez-Ibrahim/ramez-ibrahim.github.io/releases/latest) · [MIT license for code](#license) · [Contributing](.github/CONTRIBUTING.md) · [Report a security issue](.github/SECURITY.md)

## Preview locally

From the repository root, run the following command with Python 3. No dependencies or build step are required.

```sh
python3 -m http.server 8765 --bind 127.0.0.1
```

Open [localhost](http://127.0.0.1:8765/). This preview uses the saved data without changing any files.

For a preview that refreshes data in the background, stop the server and run `python3 -B scripts/avatars.py --preview` on the same port. Requests for contribution data and creator photos can update tracked files. Review those changes before committing.

## Where to make changes

| Area | Files |
| --- | --- |
| Home page and selected projects | [index.html](index.html) · [index.css](index.css) · [index.js](index.js) |
| Project cards and calendar icon | [projects.html](projects.html) · [projects.css](projects.css) · [projects.js](projects.js) |
| Credentials and preview dialog | [certifications.html](certifications.html) · [certifications.css](certifications.css) · [certifications.js](certifications.js) |
| Education, featured repositories, creators, books and podcasts | [aboutme.html](aboutme.html) · [aboutme.css](aboutme.css) · [aboutme.js](aboutme.js) |
| Navigation and appearance | [styles.css](styles.css) · [scripts.js](scripts.js) |
| Shared contribution charts and hobby animations | [activity.js](activity.js) · [hobbies.css](hobbies.css) |

Project cards are curated separately on Home and Projects. When featuring a new repository, check the featured list on About as well.

## How updates reach the site

A push to `main` publishes the site. Both refresh workflows can also be run manually from [GitHub Actions](https://github.com/Ramez-Ibrahim/ramez-ibrahim.github.io/actions). They commit changed files and request a Pages rebuild.

| Workflow | Runs | What it updates |
| --- | --- | --- |
| [GitHub stats](.github/workflows/github-stats.yml) | On pushes to `main` and every three hours | [Contribution history](data/github-contributions.json), [repository data](data/github-repos.json), and embedded contribution snapshots on Home and About |
| [Creator photos](.github/workflows/creator-photos.yml) | Every 15 minutes | [Creator images and version manifest](images/creators/) |

[The stats script](scripts/refresh-stats.cjs) queries GitHub using the workflow token. Lifetime totals sum separate calendar years. The heatmap shows a rolling year. A visible tab checks for new contribution data every five minutes.

For an immediate local refresh, run `python3 -B scripts/contributions.py`. This reads Ramez-Ibrahim’s public calendar starting in 2019 and retains the previous snapshot if parsing fails. Use `--sync-offline` to update the embedded contribution data from the saved JSON without contacting GitHub.

## Before publishing

Run `python3 scripts/check.py` to check local HTML links, fragment targets, CSS assets, saved JSON and creator photos. [Site checks](.github/workflows/checks.yml) also run JavaScript syntax checks on pull requests.

Preview the four main pages on mobile and desktop. Check navigation, certificate previews and both themes. The site follows device appearance until a visitor chooses a theme. Each page declares its color scheme before first paint so Safari can respect that choice.

## License

The [MIT License](LICENSE) applies only to Ramez Ibrahim’s original source code in this repository, including the HTML structure, CSS, JavaScript, Python and workflow code. Keep the copyright and license notice with copies or substantial portions of that code.

The license excludes personal text, résumé, photographs, certificates, artwork, logos, media and data, including content embedded in source files. These materials remain subject to their respective owners’ rights. When adapting this portfolio, replace them with your own content and update the account names and links before publishing.
