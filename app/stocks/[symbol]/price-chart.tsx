import type { Price } from "@/lib/alpha-vantage";

export function PriceChart({ prices, formatPrice }: {
  prices: Price[];
  formatPrice: (value: number) => string;
}) {
  if (prices.length < 2) return null;

  const chronological = [...prices].reverse();
  const closes = chronological.map(({ close }) => close);
  const low = Math.min(...closes);
  const high = Math.max(...closes);
  const range = high - low;
  const points = closes.map((close, index) => {
    const x = 4 + (index / (closes.length - 1)) * 632;
    const y = range ? 156 - ((close - low) / range) * 152 : 80;
    return `${x},${y}`;
  }).join(" ");

  return (
    <figure className="price-chart">
      <figcaption>
        <span>Daily closing price</span>
        <span>{formatPrice(low)} to {formatPrice(high)}</span>
      </figcaption>
      <svg viewBox="0 0 640 160" preserveAspectRatio="none" role="img" aria-label="Closing prices in trading-session order, oldest to most recent">
        <polyline points={points} fill="none" stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="chart-dates">
        <time>{chronological[0].date}</time>
        <time>{chronological[chronological.length - 1].date}</time>
      </div>
    </figure>
  );
}
