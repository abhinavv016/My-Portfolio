import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ExternalLink, RefreshCw } from "lucide-react";
import { FaGithub } from "react-icons/fa";

const GITHUB_USERNAME = "abhinavv016";
const CACHE_PREFIX = "abhinav_github_contribs_";
const CLIENT_CACHE_TTL_MS = 2 * 60 * 1000; // 2 minutes
const rawApiUrl = import.meta.env.VITE_API_URL || "http://localhost:5001";
const API_BASE_URL = rawApiUrl.replace(/\/+$/, "");

type ContributionLevel = 0 | 1 | 2 | 3 | 4;

interface ContributionDay {
  date: string;
  count: number;
  level: ContributionLevel;
}

interface ContributionApiResponse {
  total: Record<string, number>;
  contributions: ContributionDay[];
}

interface CachedPayload {
  fetchedAt: number;
  total: number;
  contributions: ContributionDay[];
}

const LEVEL_CLASSES: Record<ContributionLevel, string> = {
  0: "bg-[#f1f3f4] dark:bg-[#2d333b] text-[#9aa0a6]/70 dark:text-[#6e7681]",
  1: "bg-[#4285F4] text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.4)]",
  2: "bg-[#34A853] text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.35)]",
  3: "bg-[#FBBC05] text-[#202124] shadow-[inset_0_1px_1px_rgba(255,255,255,0.5)]",
  4: "bg-[#EA4335] text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.35)]",
};

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function readCache(yearKey: string): CachedPayload | null {
  try {
    const raw = localStorage.getItem(`${CACHE_PREFIX}${yearKey}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedPayload;
    if (
      typeof parsed?.total === "number" &&
      Array.isArray(parsed?.contributions) &&
      parsed.contributions.length > 0
    ) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function writeCache(yearKey: string, payload: CachedPayload) {
  try {
    localStorage.setItem(`${CACHE_PREFIX}${yearKey}`, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors
  }
}

function formatDate(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  if (!y || !m || !d) return isoDate;
  const dateObj = new Date(Date.UTC(y, m - 1, d));
  return dateObj.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

function buildWeeks(contributions: ContributionDay[]) {
  if (contributions.length === 0) return { weeks: [] as (ContributionDay | null)[][], monthLabels: [] as { col: number; label: string }[] };

  const sorted = [...contributions].sort((a, b) => a.date.localeCompare(b.date));
  const [fy, fm, fd] = sorted[0].date.split("-").map(Number);
  const firstDayOfWeek = new Date(Date.UTC(fy, fm - 1, fd)).getUTCDay(); // 0=Sun

  const padded: (ContributionDay | null)[] = Array(firstDayOfWeek).fill(null);
  for (const day of sorted) {
    padded.push(day);
  }
  while (padded.length % 7 !== 0) {
    padded.push(null);
  }

  const weeks: (ContributionDay | null)[][] = [];
  for (let i = 0; i < padded.length; i += 7) {
    weeks.push(padded.slice(i, i + 7));
  }

  const monthLabels: { col: number; label: string }[] = [];
  let lastMonth = -1;
  let lastCol = -3;

  weeks.forEach((week, colIdx) => {
    const firstValid = week.find((d) => d !== null);
    if (!firstValid) return;
    const month = Number(firstValid.date.split("-")[1]) - 1;
    if (month !== lastMonth && colIdx - lastCol >= 2) {
      monthLabels.push({ col: colIdx, label: MONTH_NAMES[month] });
      lastMonth = month;
      lastCol = colIdx;
    }
  });

  return { weeks, monthLabels };
}

function computeStats(contributions: ContributionDay[]) {
  let activeDays = 0;
  let longestStreak = 0;
  let run = 0;

  for (const day of contributions) {
    if (day.count > 0) {
      activeDays += 1;
      run += 1;
      if (run > longestStreak) longestStreak = run;
    } else {
      run = 0;
    }
  }

  // Current streak counting backwards from the latest day (allowing today to be 0)
  let currentStreak = 0;
  for (let i = contributions.length - 1; i >= 0; i -= 1) {
    if (contributions[i].count > 0) {
      currentStreak += 1;
    } else if (i === contributions.length - 1) {
      continue;
    } else {
      break;
    }
  }

  return { activeDays, longestStreak, currentStreak };
}

const GitHubHeatmap = () => {
  const currentYear = new Date().getFullYear();
  const yearOptions = useMemo(
    () => [
      { key: "last", label: "Last year" },
      { key: String(currentYear), label: String(currentYear) },
      { key: String(currentYear - 1), label: String(currentYear - 1) },
    ],
    [currentYear]
  );

  const [selectedYear, setSelectedYear] = useState<string>("last");
  const [contributions, setContributions] = useState<ContributionDay[]>(
    () => readCache("last")?.contributions ?? []
  );
  const [total, setTotal] = useState<number>(() => readCache("last")?.total ?? 0);
  const [loading, setLoading] = useState<boolean>(() => !readCache("last"));
  const [error, setError] = useState<string | null>(null);
  const [hovered, setHovered] = useState<ContributionDay | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const fetchContributions = useCallback(async (yearKey: string, force = false) => {
    const cached = !force ? readCache(yearKey) : null;
    if (cached) {
      setContributions(cached.contributions);
      setTotal(cached.total);
      setError(null);
      // Skip network if cache is younger than 2 minutes
      if (Date.now() - cached.fetchedAt < CLIENT_CACHE_TTL_MS) {
        setLoading(false);
        return;
      }
    } else {
      setLoading(true);
      setError(null);
    }

    const fetchJson = async (url: string): Promise<ContributionApiResponse> => {
      const res = await fetch(url);
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      return (await res.json()) as ContributionApiResponse;
    };

    try {
      let data: ContributionApiResponse;
      try {
        // Primary: direct live endpoint on our backend (no hour-long third-party cache)
        const refreshParam = force ? "&refresh=true" : "";
        data = await fetchJson(
          `${API_BASE_URL}/api/github/contributions?y=${encodeURIComponent(yearKey)}${refreshParam}`
        );
      } catch {
        // Fallback: public proxy if backend is unreachable or not yet redeployed
        data = await fetchJson(
          `https://github-contributions-api.jogruber.de/v4/${GITHUB_USERNAME}?y=${encodeURIComponent(yearKey)}`
        );
      }
      const totalKey = yearKey === "last" ? "lastYear" : yearKey;
      const resolvedTotal =
        typeof data.total?.[totalKey] === "number"
          ? data.total[totalKey]
          : data.contributions.reduce((sum, d) => sum + d.count, 0);

      setContributions(data.contributions);
      setTotal(resolvedTotal);
      setError(null);
      writeCache(yearKey, {
        fetchedAt: Date.now(),
        total: resolvedTotal,
        contributions: data.contributions,
      });
    } catch {
      if (!cached) {
        setError("Could not load live GitHub contributions right now.");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      void fetchContributions(selectedYear);
    }, 0);
    return () => clearTimeout(t);
  }, [selectedYear, fetchContributions]);

  const { weeks, monthLabels } = useMemo(() => buildWeeks(contributions), [contributions]);
  const stats = useMemo(() => computeStats(contributions), [contributions]);

  // Default scroll to the latest weeks when viewing "last year"
  useEffect(() => {
    if (selectedYear === "last" && scrollRef.current && weeks.length > 0) {
      scrollRef.current.scrollLeft = scrollRef.current.scrollWidth;
    }
  }, [selectedYear, weeks.length]);

  const handleYearChange = (key: string) => {
    if (key === selectedYear) return;
    setSelectedYear(key);
    setHovered(null);
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="max-w-[652px] border border-[#dadce0] dark:border-[#3c4043] rounded-xl p-3 sm:p-4 bg-white dark:bg-[#202124]"
    >
      {/* Header */}
      <div className="flex items-start sm:items-center justify-between gap-3 flex-wrap mb-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="p-[2px] rounded-full bg-conic from-[#4285F4] via-[#EA4335] to-[#34A853] shrink-0">
            <div className="w-7 h-7 rounded-full bg-white dark:bg-[#202124] text-[#202124] dark:text-white flex items-center justify-center">
              <FaGithub className="w-4 h-4" />
            </div>
          </div>
          <div className="min-w-0">
            <a
              href={`https://github.com/${GITHUB_USERNAME}`}
              target="_blank"
              rel="noreferrer"
              className="text-[14px] font-medium text-[#202124] dark:text-white hover:text-[#1a73e8] dark:hover:text-[#8ab4f8] inline-flex items-center gap-1 transition-colors"
            >
              {GITHUB_USERNAME}
              <ExternalLink className="w-3 h-3 opacity-60" />
            </a>
            <div className="text-[12px] text-[#5f6368] dark:text-[#9aa0a6]">
              {loading && contributions.length === 0
                ? "Loading contributions..."
                : error && contributions.length === 0
                ? "GitHub activity"
                : `${total.toLocaleString()} contributions in ${
                    selectedYear === "last" ? "the last year" : selectedYear
                  }`}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {yearOptions.map((opt) => (
            <button
              key={opt.key}
              type="button"
              onClick={() => handleYearChange(opt.key)}
              className={`text-[11px] px-2.5 py-1 rounded-full border transition ${
                selectedYear === opt.key
                  ? "bg-[#1a73e8] text-white border-[#1a73e8]"
                  : "border-[#dadce0] dark:border-[#5f6368] text-[#5f6368] dark:text-[#bdc1c6] hover:bg-[#f1f3f4] dark:hover:bg-[#3c4043]"
              }`}
            >
              {opt.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => void fetchContributions(selectedYear, true)}
            disabled={loading}
            aria-label="Refresh GitHub contributions"
            title="Refresh"
            className="p-1.5 rounded-full border border-[#dadce0] dark:border-[#5f6368] text-[#5f6368] dark:text-[#bdc1c6] hover:bg-[#f1f3f4] dark:hover:bg-[#3c4043] transition disabled:opacity-50"
          >
            <RefreshCw className={`w-3 h-3 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* Heatmap grid */}
      {loading && contributions.length === 0 ? (
        <div className="h-[172px] rounded-lg bg-[#f1f3f4] dark:bg-[#2d333b]/60 animate-pulse" />
      ) : error && contributions.length === 0 ? (
        <div className="flex items-center justify-between gap-3 py-5 px-4 rounded-lg border border-dashed border-[#dadce0] dark:border-[#3c4043] text-[13px] text-[#5f6368] dark:text-[#9aa0a6]">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void fetchContributions(selectedYear, true)}
            className="text-[#1a73e8] dark:text-[#8ab4f8] font-medium hover:underline shrink-0"
          >
            Retry
          </button>
        </div>
      ) : (
        <div ref={scrollRef} className="overflow-x-auto pb-2">
          <div className="inline-flex flex-col gap-1.5 min-w-max">
            {/* Month labels */}
            <div className="flex items-center pl-[30px] h-4 relative">
              {monthLabels.map((m) => (
                <span
                  key={`${m.label}-${m.col}`}
                  className="text-[11px] font-medium text-[#5f6368] dark:text-[#9aa0a6] absolute leading-none"
                  style={{ left: `${30 + m.col * 22}px` }}
                >
                  {m.label}
                </span>
              ))}
            </div>

            <div className="flex gap-1.5">
              {/* Weekday labels */}
              <div className="flex flex-col gap-[4px] text-[10px] text-[#5f6368] dark:text-[#9aa0a6] w-6 pr-0.5 select-none">
                <span className="h-[18px] flex items-center" />
                <span className="h-[18px] flex items-center">Mon</span>
                <span className="h-[18px] flex items-center" />
                <span className="h-[18px] flex items-center">Wed</span>
                <span className="h-[18px] flex items-center" />
                <span className="h-[18px] flex items-center">Fri</span>
                <span className="h-[18px] flex items-center" />
              </div>

              {/* Weeks */}
              <div
                className="flex gap-[4px]"
                onMouseLeave={() => setHovered(null)}
              >
                {weeks.map((week, wIdx) => (
                  <div key={wIdx} className="flex flex-col gap-[4px]">
                    {week.map((day, dIdx) =>
                      day ? (
                        <div
                          key={day.date}
                          onMouseEnter={() => setHovered(day)}
                          title={`${
                            day.count === 0
                              ? "No contributions"
                              : `${day.count} contribution${day.count === 1 ? "" : "s"}`
                          } on ${formatDate(day.date)}`}
                          className={`w-[18px] h-[18px] rounded-full flex items-center justify-center leading-none font-semibold tabular-nums select-none ${
                            day.count >= 100 ? "text-[6.5px]" : "text-[8px]"
                          } ${
                            LEVEL_CLASSES[day.level]
                          } transition-transform hover:scale-125 hover:z-10 hover:ring-1 hover:ring-[#202124]/40 dark:hover:ring-white/60`}
                        >
                          {day.count}
                        </div>
                      ) : (
                        <div key={`empty-${wIdx}-${dIdx}`} className="w-[18px] h-[18px]" />
                      )
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer: hover readout / stats + legend */}
      {contributions.length > 0 && (
        <div className="mt-2.5 pt-2.5 border-t border-[#ecedef] dark:border-[#3c4043] flex items-center justify-between gap-3 flex-wrap text-[11px] text-[#5f6368] dark:text-[#9aa0a6]">
          <div className="min-h-[16px]">
            {hovered ? (
              <span className="text-[#202124] dark:text-[#e8eaed] font-medium">
                {hovered.count === 0
                  ? "No contributions"
                  : `${hovered.count} contribution${hovered.count === 1 ? "" : "s"}`}{" "}
                <span className="font-normal text-[#5f6368] dark:text-[#9aa0a6]">
                  on {formatDate(hovered.date)}
                </span>
              </span>
            ) : (
              <span>
                Active days: <strong className="text-[#202124] dark:text-[#e8eaed]">{stats.activeDays}</strong>
                {" · "}Longest streak:{" "}
                <strong className="text-[#202124] dark:text-[#e8eaed]">{stats.longestStreak}d</strong>
                {selectedYear === "last" && (
                  <>
                    {" · "}Current:{" "}
                    <strong className="text-[#202124] dark:text-[#e8eaed]">{stats.currentStreak}d</strong>
                  </>
                )}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <span>Less</span>
            {([0, 1, 2, 3, 4] as ContributionLevel[]).map((lvl) => (
              <span
                key={lvl}
                className={`w-3 h-3 rounded-full ${LEVEL_CLASSES[lvl]}`}
              />
            ))}
            <span>More</span>
          </div>
        </div>
      )}
    </motion.section>
  );
};

export default GitHubHeatmap;
