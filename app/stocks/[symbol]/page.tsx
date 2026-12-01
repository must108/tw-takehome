import Link from "next/link";
import { notFound } from "next/navigation";
import { getOverview, getPrices, RATE_LIMIT_MESSAGE } from "@/lib/alpha-vantage";
import { StockLogo } from "@/app/stock-logo";
import { PriceChart } from "./price-chart";
import { stocks } from "@/lib/stocks";

const number = new Intl.NumberFormat("en-US");
const decimal = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const dates = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

function display(value?: string) {
  const text = value?.trim();
  return text && !/^(none|null|n\/a|-|undefined)$/i.test(text) ? text : "N/A";
}

export default async function StockPage({ params }: PageProps<"/stocks/[symbol]">) {
  const { symbol } = await params;
  const stock = stocks.find((item) => item.symbol === symbol.toUpperCase());
  if (!stock) notFound();

  const [overview, history] = await Promise.all([
    getOverview(stock.symbol),
    getPrices(stock.symbol),
  ]);

  const rateLimited = overview.error === RATE_LIMIT_MESSAGE || history.error === RATE_LIMIT_MESSAGE;
  const company = overview.data;
  const currency = display(company?.Currency);
  const formatPrice = /^[A-Z]{3}$/.test(currency)
    ? new Intl.NumberFormat("en-US", { style: "currency", currency }).format
    : decimal.format;
  const marketCap = Number(company?.MarketCapitalization);
  const fields = [
    ["Symbol", display(company?.Symbol)],
    ["Asset type", display(company?.AssetType)],
    ["Exchange", display(company?.Exchange)],
    ["Sector", display(company?.Sector)],
    ["Industry", display(company?.Industry)],
    ["Market capitalization", marketCap > 0 ? formatPrice(marketCap) : "N/A"],
  ];

  return (
    <main className="shell">
      <Link href="/" className="back-link">Browse stocks</Link>
      <header className="page-heading">
        <div className="company-mark">
          <StockLogo domain={stock.domain} />
          <p className="ticker">{stock.symbol}</p>
        </div>
        <h1>{company?.Name ? display(company.Name) : stock.name}</h1>
        {company && <p>{display(company.Description)}</p>}
      </header>

      {company && (
        <dl className="facts">
          {fields.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}

      {rateLimited && !company && !history.prices?.length && (
        <p role="status">{RATE_LIMIT_MESSAGE}</p>
      )}

      {history.prices && history.prices.length > 0 && (
        <section className="history" aria-labelledby="history-heading">
          <h2 id="history-heading">Price history</h2>
          <PriceChart prices={history.prices} formatPrice={formatPrice} />
          <table aria-labelledby="history-heading">
            <thead>
              <tr>
                <th scope="col">Date</th>
                <th scope="col">Close</th>
                <th scope="col">Volume</th>
                <th scope="col">Change</th>
              </tr>
            </thead>
            <tbody>
              {history.prices.map(({ date, close, volume, change }) => (
                <tr key={date}>
                  <th scope="row">{dates.format(new Date(date))}</th>
                  <td>{formatPrice(close)}</td>
                  <td>{number.format(volume)}</td>
                  <td>{change === null ? "N/A" : `${change > 0 ? "+" : ""}${decimal.format(change)}%`}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </main>
  );
}
