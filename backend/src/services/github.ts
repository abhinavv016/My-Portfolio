export type ContributionLevel = 0 | 1 | 2 | 3 | 4;

export interface GitHubContributionDay {
  date: string;
  count: number;
  level: ContributionLevel;
}

export interface GitHubContributionsResponse {
  username: string;
  year: string;
  total: Record<string, number>;
  contributions: GitHubContributionDay[];
  source: "graphql" | "github-html";
  fetchedAt: string;
}

interface CacheEntry {
  expiresAt: number;
  data: GitHubContributionsResponse;
}

const CACHE_TTL_MS = 2 * 60 * 1000; // 2 minutes
const memoryCache = new Map<string, CacheEntry>();

function parseLevel(raw: string | undefined): ContributionLevel {
  const n = Number(raw);
  if (n >= 1 && n <= 4) return n as ContributionLevel;
  return 0;
}

function parseTooltipCount(text: string): number {
  const trimmed = text.trim();
  if (/^no\s+contributions?/i.test(trimmed)) return 0;
  const match = trimmed.match(/^(\d[\d,]*)\s+contribution/i);
  if (match) {
    return Number(match[1].replace(/,/g, "")) || 0;
  }
  return 0;
}

function parseContributionsHtml(
  html: string,
  username: string,
  yearKey: string
): GitHubContributionsResponse {
  // Build map: componentId -> count from <tool-tip for="id">...</tool-tip>
  const tooltipCounts = new Map<string, number>();
  const tooltipRegex = /<tool-tip[^>]*\bfor="([^"]+)"[^>]*>([\s\S]*?)<\/tool-tip>/g;
  let tipMatch: RegExpExecArray | null;
  while ((tipMatch = tooltipRegex.exec(html)) !== null) {
    tooltipCounts.set(tipMatch[1], parseTooltipCount(tipMatch[2]));
  }

  const contributions: GitHubContributionDay[] = [];
  const tdRegex = /<td\b[^>]*class="[^"]*ContributionCalendar-day[^"]*"[^>]*>/g;
  let tdMatch: RegExpExecArray | null;

  while ((tdMatch = tdRegex.exec(html)) !== null) {
    const tag = tdMatch[0];
    const dateMatch = tag.match(/\bdata-date="(\d{4}-\d{2}-\d{2})"/);
    if (!dateMatch) continue;

    const idMatch = tag.match(/\bid="([^"]+)"/);
    const levelMatch = tag.match(/\bdata-level="([0-4])"/);

    const date = dateMatch[1];
    const level = parseLevel(levelMatch?.[1]);
    const count = idMatch ? (tooltipCounts.get(idMatch[1]) ?? 0) : 0;

    contributions.push({ date, count, level });
  }

  contributions.sort((a, b) => a.date.localeCompare(b.date));

  const computedTotal = contributions.reduce((sum, d) => sum + d.count, 0);
  const totalKey = yearKey === "last" ? "lastYear" : yearKey;

  return {
    username,
    year: yearKey,
    total: { [totalKey]: computedTotal },
    contributions,
    source: "github-html",
    fetchedAt: new Date().toISOString(),
  };
}

const LEVEL_ENUM_MAP: Record<string, ContributionLevel> = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
};

async function fetchViaGraphQL(
  username: string,
  yearKey: string,
  token: string
): Promise<GitHubContributionsResponse> {
  const isSpecificYear = /^\d{4}$/.test(yearKey);
  const variables: Record<string, string> = { username };
  let collectionArgs = "";

  if (isSpecificYear) {
    variables.from = `${yearKey}-01-01T00:00:00Z`;
    variables.to = `${yearKey}-12-31T23:59:59Z`;
    collectionArgs = "(from: $from, to: $to)";
  }

  const query = `
    query($username: String!${isSpecificYear ? ", $from: DateTime!, $to: DateTime!" : ""}) {
      user(login: $username) {
        contributionsCollection${collectionArgs} {
          contributionCalendar {
            totalContributions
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
  `;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const res = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        "User-Agent": "portfolio-stats-api",
      },
      body: JSON.stringify({ query, variables }),
      signal: controller.signal,
    });

    if (!res.ok) {
      throw new Error(`GitHub GraphQL HTTP ${res.status}`);
    }

    const json = (await res.json()) as {
      data?: {
        user?: {
          contributionsCollection?: {
            contributionCalendar?: {
              totalContributions: number;
              weeks: {
                contributionDays: {
                  date: string;
                  contributionCount: number;
                  contributionLevel: string;
                }[];
              }[];
            };
          };
        };
      };
      errors?: { message: string }[];
    };

    const calendar = json.data?.user?.contributionsCollection?.contributionCalendar;
    if (!calendar) {
      throw new Error(json.errors?.[0]?.message || "Missing contributionCalendar in GraphQL response");
    }

    const contributions: GitHubContributionDay[] = [];
    for (const week of calendar.weeks) {
      for (const day of week.contributionDays) {
        contributions.push({
          date: day.date,
          count: day.contributionCount,
          level: LEVEL_ENUM_MAP[day.contributionLevel] ?? 0,
        });
      }
    }

    contributions.sort((a, b) => a.date.localeCompare(b.date));
    const totalKey = yearKey === "last" ? "lastYear" : yearKey;

    return {
      username,
      year: yearKey,
      total: { [totalKey]: calendar.totalContributions },
      contributions,
      source: "graphql",
      fetchedAt: new Date().toISOString(),
    };
  } finally {
    clearTimeout(timeout);
  }
}

async function fetchViaGitHubHtml(
  username: string,
  yearKey: string
): Promise<GitHubContributionsResponse> {
  const isSpecificYear = /^\d{4}$/.test(yearKey);
  const url = isSpecificYear
    ? `https://github.com/users/${encodeURIComponent(username)}/contributions?from=${yearKey}-01-01&to=${yearKey}-12-31`
    : `https://github.com/users/${encodeURIComponent(username)}/contributions`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; portfolio-stats-api/1.0)",
        "Cache-Control": "no-cache",
      },
      signal: controller.signal,
    });

    if (!res.ok) {
      throw new Error(`GitHub HTTP ${res.status}`);
    }

    const html = await res.text();
    const parsed = parseContributionsHtml(html, username, yearKey);

    if (parsed.contributions.length === 0) {
      throw new Error("Could not parse any contribution days from GitHub HTML");
    }

    return parsed;
  } finally {
    clearTimeout(timeout);
  }
}

export async function fetchGitHubContributions(
  username: string = process.env.GITHUB_USERNAME || "abhinavv016",
  rawYear: string = "last",
  forceRefresh: boolean = false
): Promise<GitHubContributionsResponse> {
  const yearKey = /^\d{4}$/.test(rawYear) ? rawYear : "last";
  const cacheKey = `${username.toLowerCase()}:${yearKey}`;

  if (!forceRefresh) {
    const cached = memoryCache.get(cacheKey);
    if (cached && Date.now() < cached.expiresAt) {
      return cached.data;
    }
  }

  const token = process.env.GITHUB_TOKEN?.trim();
  let result: GitHubContributionsResponse;

  if (token) {
    try {
      result = await fetchViaGraphQL(username, yearKey, token);
    } catch {
      // Fallback to direct GitHub HTML if token expires or fails
      result = await fetchViaGitHubHtml(username, yearKey);
    }
  } else {
    result = await fetchViaGitHubHtml(username, yearKey);
  }

  memoryCache.set(cacheKey, {
    expiresAt: Date.now() + CACHE_TTL_MS,
    data: result,
  });

  return result;
}
