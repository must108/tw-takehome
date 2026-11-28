import { cacheLife } from "next/cache";

type Overview = Partial<Record<
  "Symbol" | "AssetType" | "Name" | "Description" | "Exchange" |
  "Sector" | "Industry" | "MarketCapitalization" | "Currency",
  string
>>;

type DailySeries = Record<string, { "4. close": string; "5. volume": string }>;

export type Price = {
  date: string;
  close: number;
  volume: number;
  change: number | null;
};

type Endpoint = "OVERVIEW" | "TIME_SERIES_DAILY";

export const RATE_LIMIT_MESSAGE = "Alpha Vantage reached its request limit. Try again after your quota resets.";

function providerError(message: string, endpoint: Endpoint) {
  if (/rate limit|requests per (day|minute)|call frequency|quota/i.test(message)) {
    return RATE_LIMIT_MESSAGE;
  }
  if (/premium endpoint|premium (?:api )?key|premium subscription/i.test(message)) {
    return endpoint === "OVERVIEW"
      ? "Company overview requires an Alpha Vantage key with access to OVERVIEW."
      : "Alpha Vantage denied access to daily prices (TIME_SERIES_DAILY).";
  }
  if (/api\s*key/i.test(message)) return "Alpha Vantage rejected the API key. Check your .env file.";
  return "Alpha Vantage could not load this data.";
}

async function fetchData<T>(endpoint: Endpoint, symbol: string, apikey: string) {
  const params = new URLSearchParams({ function: endpoint, symbol, apikey });
  if (endpoint === "TIME_SERIES_DAILY") params.set("outputsize", "compact");

  try {
    const response = await fetch(`https://www.alphavantage.co/query?${params}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) return { error: "Alpha Vantage is temporarily unavailable." };

    const data: T & { Note?: string; Information?: string; "Error Message"?: string } =
      await response.json();
    const message = data.Note ?? data.Information;
    if (message) return { error: providerError(message, endpoint) };
    if (data["Error Message"]) return { error: "Alpha Vantage could not load this symbol." };

    return { data };
  } catch {
    return { error: "Could not reach Alpha Vantage. Try again later." };
  }
}

async function cachedQuery<T>(endpoint: Endpoint, symbol: string, apikey: string) {
  "use cache";
  const result = await fetchData<T>(endpoint, symbol, apikey);
  cacheLife(result.error
    ? { stale: 0, revalidate: 15, expire: 30 }
    : { stale: 300, revalidate: 3600, expire: 86400 });
  return result;
}

async function query<T>(endpoint: Endpoint, symbol: string): Promise<
  { data: T; error?: never } | { data?: never; error: string }
> {
  const apikey = process.env.ALPHA_VANTAGE_API_KEY;
  if (!apikey) return { error: "Set ALPHA_VANTAGE_API_KEY in .env to load stock data." };
  return cachedQuery<T>(endpoint, symbol, apikey);
}

export function getOverview(symbol: string) {
  return query<Overview>("OVERVIEW", symbol);
}

export async function getPrices(symbol: string) {
  const result = await query<{ "Time Series (Daily)"?: DailySeries }>("TIME_SERIES_DAILY", symbol);
  if (!result.data) return { error: result.error };

  const series = result.data["Time Series (Daily)"];
  if (!series) return { error: "No daily prices are available." };

  const dates = Object.keys(series).sort().reverse();
  const prices: Price[] = dates.map((date, index) => {
    const close = Number(series[date]["4. close"]);
    const previous = Number(series[dates[index + 1]]?.["4. close"]);
    return {
      date,
      close,
      volume: Number(series[date]["5. volume"]),
      change: previous > 0 ? ((close - previous) / previous) * 100 : null,
    };
  });

  return { prices };
}
