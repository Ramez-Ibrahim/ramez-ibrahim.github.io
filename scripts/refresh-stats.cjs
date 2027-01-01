const fs = require('fs');

const headers = {
  Authorization: `Bearer ${process.env.GH_TOKEN}`,
  Accept: 'application/vnd.github+json',
  'Content-Type': 'application/json',
  'User-Agent': 'github-stats-workflow',
};

const GITHUB_OWNER = process.env.GITHUB_REPOSITORY.split('/')[0];

async function graphql(query, variables = {}) {
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers,
    body: JSON.stringify({ query, variables }),
  });
  if (!res.ok) throw new Error(`GraphQL HTTP ${res.status}`);
  const json = await res.json();
  if (json.errors) throw new Error(JSON.stringify(json.errors));
  return json.data;
}

async function rest(path) {
  const res = await fetch(`https://api.github.com${path}`, { headers });
  if (!res.ok) throw new Error(`REST ${path} HTTP ${res.status}`);
  return res.json();
}

const levels = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
};

// Avoid commits and rebuilds when only timestamps have changed.
function saveIfChanged(file, out) {
  const compare = value => JSON.stringify(value, function(key, field) {
    if (key === 'generatedAt') return undefined;
    if (key === 'pushed_at' && this.name === process.env.GITHUB_REPOSITORY.split('/')[1]) return undefined;
    return field;
  });
  if (fs.existsSync(file) && compare(JSON.parse(fs.readFileSync(file))) === compare(out)) return;
  fs.writeFileSync(file, JSON.stringify(out, null, 2) + '\n');
}

async function refreshRepos() {
  const repos = await rest(`/users/${GITHUB_OWNER}/repos?per_page=100&sort=updated`);
  const languageTotals = {};
  repos.sort((a, b) => a.name.localeCompare(b.name));
  const slim = repos.map((r) => ({
    name: r.name,
    description: r.description,
    html_url: r.html_url,
    language: r.language,
    stargazers_count: r.stargazers_count,
    pushed_at: r.pushed_at,
  }));

  for (const repo of slim) {
    const langs = await rest(`/repos/${GITHUB_OWNER}/${encodeURIComponent(repo.name)}/languages`);
    Object.entries(langs).forEach(([lang, bytes]) => {
      languageTotals[lang] = (languageTotals[lang] || 0) + bytes;
    });
  }

  const out = {
    generatedAt: new Date().toISOString(),
    repos: slim,
    languageTotals,
  };

  saveIfChanged('data/github-repos.json', out);
  console.log(`Refreshed repos: ${slim.length} repos`);
}

async function main() {
  const profile = await graphql(`
    query($login: String!) {
      user(login: $login) {
        createdAt
        contributionsCollection {
          contributionCalendar {
            weeks {
              contributionDays {
                date
                contributionCount
                contributionLevel
              }
            }
          }
        }
      }
    }
  `, { login: GITHUB_OWNER });

  const sumDays = (weeks) =>
    weeks.reduce((sum, w) => sum + w.contributionDays.reduce((s, d) => s + d.contributionCount, 0), 0);

  const collection = profile.user.contributionsCollection;
  const startYear = new Date(profile.user.createdAt).getUTCFullYear();
  const endYear = new Date().getUTCFullYear();

  const lastYearTotal = sumDays(collection.contributionCalendar.weeks);

  const weeks = collection.contributionCalendar.weeks.map((w) =>
    w.contributionDays.map((d) => ({
      date: d.date,
      count: d.contributionCount,
      level: levels[d.contributionLevel] !== undefined ? levels[d.contributionLevel] : 0,
    }))
  );

  let lifetime = 0;
  for (let y = startYear; y <= endYear; y++) {
    const yearly = await graphql(
      `query($login: String!, $from: DateTime!, $to: DateTime!) {
        user(login: $login) {
          contributionsCollection(from: $from, to: $to) {
            contributionCalendar {
              weeks {
                contributionDays {
                  contributionCount
                }
              }
            }
          }
        }
      }`,
      { login: GITHUB_OWNER, from: `${y}-01-01T00:00:00Z`, to: `${y}-12-31T23:59:59Z` }
    );
    const yearlyTotal = sumDays(yearly.user.contributionsCollection.contributionCalendar.weeks);
    lifetime += yearlyTotal;
    console.log(`${y}: ${yearlyTotal}`);
  }

  const out = {
    generatedAt: new Date().toISOString(),
    lifetimeContributions: lifetime,
    lastYearTotalContributions: lastYearTotal,
    weeks,
  };

  saveIfChanged('data/github-contributions.json', out);
  console.log(`Refreshed: lifetime=${lifetime}, lastYear=${lastYearTotal}`);

  await refreshRepos();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
