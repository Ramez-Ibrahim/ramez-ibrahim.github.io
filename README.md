# Ramez Ibrahim’s Portfolio

Visit the [portfolio](https://ramez-ibrahim.github.io/). To preview it locally, run `python3 -B scripts/avatars.py --preview` from the repository root and open http://127.0.0.1:8765.

Edit [projects.html](projects.html) and [projects.js](projects.js) to change how projects are presented. The [Refresh GitHub Stats workflow](.github/workflows/github-stats.yml) queries GitHub and writes [contribution activity](data/github-contributions.json) and [repository information](data/github-repos.json). Edit the workflow to change how those files are generated.

The local preview checks the public contribution calendar in the background when the last snapshot is at least an hour old. Run `python3 -B scripts/contributions.py` for an immediate refresh. The local calendar parser is specific to Ramez-Ibrahim and uses 2019 as the first year. If GitHub changes the calendar markup, the previous snapshot stays available.

The Pages workflow uses GitHub GraphQL on pushes to main, manual runs, and a three-hour schedule. Lifetime totals use non-overlapping calendar years. The heatmap uses GitHub’s rolling year. A visible tab revalidates the saved data every five minutes. Opening the files directly uses the last saved snapshot.
